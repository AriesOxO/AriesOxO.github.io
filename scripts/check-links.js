'use strict';
const { spawnSync } = require('node:child_process');

// Windows 的 python3 可能指向商店别名；先确认可用的 Python 3。
const candidates = process.platform === 'win32'
  ? [['python'], ['py', '-3'], ['python3']]
  : [['python3'], ['python']];
for (const [command, ...prefix] of candidates) {
  const probe = spawnSync(command, [...prefix, '-c',
    'import sys; sys.exit(0 if sys.version_info.major >= 3 else 1)'],
  { encoding: 'utf8', timeout: 5000, windowsHide: true });
  if (probe.error || probe.status !== 0) continue;
  const result = spawnSync(command, [...prefix, 'scripts/links.py'],
    { stdio: 'inherit', windowsHide: true });
  if (result.error) console.error('链接检查无法启动：', result.error.message);
  process.exit(result.error ? 1 : result.status ?? 1);
}
console.error('链接检查需要可用的 Python 3，请安装后重试。');
process.exit(1);
