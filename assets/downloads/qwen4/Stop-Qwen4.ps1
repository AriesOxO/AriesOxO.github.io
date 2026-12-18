param([ValidateSet(8080, 8888)][int]$Port = 8888)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$exe = Join-Path $PSScriptRoot 'llama-server.exe'
$servers = @(Get-CimInstance Win32_Process -Filter "Name='llama-server.exe'" | Where-Object {
    $_.ExecutablePath -eq $exe -and
    $_.CommandLine -match '(?i)--alias\s+"?qwen4-35b-a3b-ud-iq4_xs"?(?:\s|$)' -and
    $_.CommandLine -match '--host\s+"?(?:127\.0\.0\.1|0\.0\.0\.0)"?(?:\s|$)' -and
    $_.CommandLine -match ('--port\s+"?' + $Port + '"?(?:\s|$)')
})
foreach ($server in $servers) {
    $process = Get-Process -Id $server.ProcessId -ErrorAction SilentlyContinue
    if ($null -ne $process -and $process.Path -eq $exe) {
        $process.Kill()
        if (-not $process.WaitForExit(15000)) {
            throw "停止 Qwen4 进程 $($process.Id) 超时。"
        }
        Write-Output "已停止 Qwen4 进程 $($process.Id)。"
    }
}
if ($servers.Count -eq 0) { Write-Output 'Qwen4 当前已停止。' }
