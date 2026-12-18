param(
    [switch]$WithVision,
    [ValidateRange(0, 6144)][int]$MoeCacheMiB = 2048,
    [ValidateRange(0.0, 1.0)][double]$MoeCacheCpuShare = 0.75,
    [ValidateRange(4, 24)][int]$Threads = 10,
    [ValidateRange(4, 32)][int]$ThreadsBatch = 16,
    [ValidatePattern('^(?:\d+-\d+(?:,\d+-\d+)*)?$')][string]$CpuRange = '',
    [ValidateRange(1, 4)][int]$DraftMax = 3,
    [ValidateSet(16384, 24576, 32768, 65536, 131072)][int]$CtxSize = 16384,
    [ValidateRange(0, 32)][int]$WorkingSetGiB = 30,
    [ValidateSet('127.0.0.1', '0.0.0.0')][string]$ListenAddress = '127.0.0.1'
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
if ($MoeCacheMiB -eq 0) {
    $MoeCacheMiB = switch ($CtxSize) {
        16384  { 3072 }
        24576  { 3072 }
        32768  { 3072 }
        65536  { 2048 }
        131072 { 2048 }
        default { 3072 }
    }
}
$modelName = 'qwen4-35b-a3b-ud-iq4_xs'
$baseUrl = 'http://127.0.0.1:8888'
$exe = Join-Path $PSScriptRoot 'llama-server.exe'
$rootDir = Split-Path $PSScriptRoot -Parent
$model = Join-Path $rootDir 'Qwen4-35B-A3B\Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf'
$modelPart2 = Join-Path $rootDir 'Qwen4-35B-A3B\Qwen4-35B-A3B-UD-IQ4_XS-00002-of-00002.gguf'
$mmproj = Join-Path (Split-Path $model -Parent) 'mmproj-F16.gguf'
$log = Join-Path $PSScriptRoot 'qwen4-server.err.log'
$stdout = Join-Path $PSScriptRoot 'qwen4-server.out.log'

if (-not (Test-Path $exe)) { throw "找不到服务程序：$exe" }
if (-not (Test-Path $model)) { throw "找不到模型第一分片：$model" }
if (-not (Test-Path $modelPart2)) { throw "找不到模型第二分片：$modelPart2" }

$vision = $WithVision.IsPresent
if ($vision -and !(Test-Path -LiteralPath $mmproj -PathType Leaf)) { throw "请先下载视觉投影文件 $mmproj" }

function Assert-QwenVision {
    if (-not $vision) { return }
    $props = Invoke-RestMethod "$baseUrl/props" -TimeoutSec 10
    if ($props.modalities.vision -ne $true) {
        throw "服务未启用图片输入，请检查视觉投影文件并重启服务。日志：$log"
    }
}

$startupMutex = [Threading.Mutex]::new($false, 'Local\Qwen4-35B-A3B-8888-Startup')
$ownsStartupMutex = $false
try {
    try { $ownsStartupMutex = $startupMutex.WaitOne(0) }
    catch [Threading.AbandonedMutexException] { $ownsStartupMutex = $true }
    if (-not $ownsStartupMutex) { throw '另一个启动任务正在加载模型，请稍后再试。' }

    $client = [Net.Sockets.TcpClient]::new()
    try {
        try { $null = $client.ConnectAsync('127.0.0.1', 8888).Wait(500) }
        catch [AggregateException] {}
        if ($client.Connected) {
            $owner = Get-NetTCPConnection -State Listen -LocalPort 8888 -ErrorAction SilentlyContinue |
                Where-Object LocalAddress -in @('127.0.0.1', '0.0.0.0', '::') | Select-Object -First 1
            if ($owner -and (Get-Process -Id $owner.OwningProcess -ErrorAction SilentlyContinue).Path -eq $exe) {
                $health = Invoke-RestMethod "$baseUrl/health" -TimeoutSec 10
                $models = Invoke-RestMethod "$baseUrl/v1/models" -TimeoutSec 10
                if ($health.status -eq 'ok' -and $models.data.id -contains $modelName) {
                    if ($owner.LocalAddress -ne $ListenAddress) {
                        throw '服务的监听地址与请求的配置不同，请先停止服务，再按新配置启动。'
                    }
                    Assert-QwenVision
                    Write-Output "Qwen4 已运行：$baseUrl/v1；监听地址：$ListenAddress`:8888。"
                    return
                }
            }
            throw '端口 8888 已被占用，请先停止占用它的服务。'
        }
    } finally { $client.Dispose() }

    if (-not ('QwenMemHelper' -as [type])) {
        Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
[StructLayout(LayoutKind.Sequential, CharSet = CharSet.Auto)]
public class QwenMemoryStatusEx {
    public uint dwLength = (uint)Marshal.SizeOf(typeof(QwenMemoryStatusEx));
    public uint dwMemoryLoad;
    public ulong ullTotalPhys;
    public ulong ullAvailPhys;
    public ulong ullTotalPageFile;
    public ulong ullAvailPageFile;
    public ulong ullTotalVirtual;
    public ulong ullAvailVirtual;
    public ulong ullAvailExtendedVirtual;
}
public static class QwenMemHelper {
    [DllImport("kernel32.dll", CharSet = CharSet.Auto, SetLastError = true)]
    public static extern bool GlobalMemoryStatusEx([In, Out] QwenMemoryStatusEx lpBuffer);
    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern bool SetProcessWorkingSetSizeEx(IntPtr proc, UIntPtr min, UIntPtr max, uint flags);
    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern bool GetProcessWorkingSetSizeEx(IntPtr proc, out UIntPtr min, out UIntPtr max, out uint flags);
}
'@
    }

    $mem = New-Object QwenMemoryStatusEx
    if ([QwenMemHelper]::GlobalMemoryStatusEx($mem)) {
        $availGiB = [math]::Round($mem.ullAvailPhys / 1GB, 2)
    if ($availGiB -lt 4.5) {
        Write-Warning "模型启动前可用内存只有 ${availGiB} GiB。工作集上限不会预先分配内存；若系统明显换页或卡顿，可降低工作集上限或关闭占用内存较多的程序。"
        }
    }

    $cpuShareStr = [string]::Format([Globalization.CultureInfo]::InvariantCulture, '{0:0.##}', $MoeCacheCpuShare)
    # 显存余量较小，使用 CPU 运行视觉编码器。
    $serverArgs = @(

        '-m', ('"' + $model + '"'), '--alias', $modelName, '--host', $ListenAddress, '--port', '8888',
        '--cors-origins', 'localhost', '--no-ui-mcp-proxy', '--no-agent',
        '-ngl', '99', '-ncmoe', '40', '--moe-cache-mib', "$MoeCacheMiB", '--moe-cache-cpu-share', $cpuShareStr,
        '-t', "$Threads", '-tb', "$ThreadsBatch", '-fa', 'on', '--jinja',
        '-c', "$CtxSize", '-np', '1', '--load-mode', 'mmap', '--lazy-mode', 'on', '-ot', 'per_layer_token_embd=CPU',
        '--spec-type', 'draft-mtp', '--spec-draft-n-max', "$DraftMax", '-ub', '1024', '-ctk', 'q4_0', '-ctv', 'q4_0',
        '--reasoning', 'auto', '--reasoning-format', 'deepseek', '--no-reasoning-preserve',
        '--cache-ram', '1024', '--ctx-checkpoints', '32', '--checkpoint-min-step', '1024'
    )
    if ($vision) {
        $serverArgs += @('--mmproj', ('"' + $mmproj + '"'), '--no-mmproj-offload')
    }
    if ($CpuRange -ne '') {
        $serverArgs += @('-Cr', $CpuRange)
    }

    $process = Start-Process -FilePath $exe -WorkingDirectory $PSScriptRoot -ArgumentList $serverArgs -WindowStyle Hidden -RedirectStandardError $log -RedirectStandardOutput $stdout -PassThru
    try {
        $process.PriorityClass = 'Normal'
        if ($WorkingSetGiB -gt 0) {
            $maximum = [UIntPtr]::new([uint64]($WorkingSetGiB * 1GB))
            $minimum = [UIntPtr]::new([uint64](4MB))
            # 禁用工作集最小值硬限制，启用工作集最大值硬限制。
            if (-not [QwenMemHelper]::SetProcessWorkingSetSizeEx($process.Handle, $minimum, $maximum, 6)) {
                throw "无法应用工作集限制，Windows 错误码：$([Runtime.InteropServices.Marshal]::GetLastWin32Error())。"
            }
            $low = [UIntPtr]::Zero
            $high = [UIntPtr]::Zero
            $flags = [uint32]0
            if (-not [QwenMemHelper]::GetProcessWorkingSetSizeEx($process.Handle, [ref]$low, [ref]$high, [ref]$flags) -or
                ($flags -band 4) -eq 0 -or $high -ne $maximum) {
                throw '无法验证工作集限制是否生效。'
            }
        }
        $deadline = (Get-Date).AddMinutes(4)
        while ((Get-Date) -lt $deadline) {
            if ($process.HasExited) { throw "Qwen4 在启动期间退出，请检查日志：$log" }
            try { $health = Invoke-RestMethod "$baseUrl/health" -TimeoutSec 2 }
            catch { $health = $null }
            if ($health.status -eq 'ok') {
                $models = Invoke-RestMethod "$baseUrl/v1/models" -TimeoutSec 10
                if ($models.data.id -notcontains $modelName) { throw '健康检查通过，但返回的模型名称不匹配。' }
                Assert-QwenVision
                $wsLabel = if ($WorkingSetGiB -gt 0) { "工作集上限 $WorkingSetGiB GiB" } else { '未限制工作集上限' }
                Write-Output "Qwen4 已就绪：$baseUrl/v1；监听 $ListenAddress`:8888；进程 $($process.Id)；缓存 ${MoeCacheMiB} MiB；CPU 分担 $cpuShareStr；线程 $Threads/$ThreadsBatch；CPU 范围 $CpuRange；草稿 $DraftMax；上下文 $CtxSize；$wsLabel。"
                return
            }
            Start-Sleep -Seconds 1
        }
        throw "Qwen4 未在四分钟内就绪，请检查日志：$log"
    } catch {
        if (-not $process.HasExited) { $process.Kill() }
        throw
    }
} finally {
    if ($ownsStartupMutex) { $startupMutex.ReleaseMutex() }
    $startupMutex.Dispose()
}
