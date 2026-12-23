'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { release, sync, shouldBuild } = require('../scripts/releases');

const repo = 'example/demo';
const url = 'https://github.com/' + repo;
const project = { project: 'demo', repo: url };
const latest = {
  id: 2, tag_name: 'v2', published_at: '2026-12-23T17:15:08Z',
  html_url: url + '/releases/tag/v2',
  body: '### Improved / 优化\n- 确认菜单默认选中取消，编辑后还会重新检查。',
  assets: [{ state: 'uploaded', name: 'app.apk',
    browser_download_url: url + '/releases/download/v2/app.apk' },
  { state: 'starter' }]
};

async function fixture(path) {
  if (path === repo) return { private: false };
  if (path.endsWith('/latest')) return latest;
  return [latest, { ...latest, id: 3, prerelease: true },
    { ...latest, id: 4, draft: true }, { ...latest, id: 1, tag_name: 'v1' }];
}

test('手动维护和非 GitHub 项目不发起查询，也不使用旧记录', async () => {
  let calls = 0;
  const result = await sync([{ ...project, release_sync: false },
    { version: 'v1' }, { repo: 'https://github.com.example.org/a/b' }],
  { demo: {} }, () => calls++);
  assert.equal(calls, 0);
  assert.deepEqual(result, {});
});

test('只读取公开仓库的正式版、有效附件和中文摘要，日期按上海时区显示', async () => {
  const data = await release(repo, fixture);
  assert.deepEqual(data.history.map(item => item.tag), ['v2', 'v1']);
  assert.equal(data.history[0].date, '2026-12-24');
  assert.match(data.history[0].title, /^确认菜单/);
  assert.equal(data.assets.length, 1);
  assert.equal(await release(repo, async () => ({ private: true })), null);
});

test('单个仓库异常时只复用同一仓库的有效记录，其他项目继续同步', async () => {
  const data = await release(repo, fixture);
  const offline = async () => { throw Error('超时'); };
  const other = { project: 'other', repo: url + '-new' };
  const previous = { demo: data, other: data };
  assert.deepEqual(await sync([project, other], previous, offline), { demo: data });
  const fresh = await sync([other, project], {}, id => id === repo ? data : offline());
  assert.deepEqual(fresh, { demo: data });
  assert.deepEqual(await sync([project], previous, () => null), {});
});

test('定时任务只在展示数据变化后构建，推送和手动执行始终构建', () => {
  const before = { demo: { assets: [] } };
  assert.equal(shouldBuild('schedule', { demo: { assets: [] } }, before), false);
  assert.equal(shouldBuild('schedule', { demo: { assets: ['app'] } }, before), true);
  assert.equal(shouldBuild('push', before, before), true);
  assert.equal(shouldBuild('workflow_dispatch', before, before), true);
});
