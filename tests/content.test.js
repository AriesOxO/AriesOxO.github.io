const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const c = require('../admin/content');
const db = {
  projects: [{ project: 'demo', title: '案例', order: 1 }],
  posts: [{ project: 'demo', series_order: 3, title: '旧文' }],
  rules: c.load(fs.readFileSync('_data/content_rules.yml', 'utf8')),
  series: {}, templates: {}
};
const post = { ...c.create(db, 'development-log', '开发', 'demo'), description: '摘要' };
const check = (meta, text = '正文') => c.check(db, meta, text, false).errors;
const cli = resolve('scripts/content.js');
const legacyPath = '_posts/2020-01-01-legacy.md';
const legacyText = '---\nlayout: article\ntitle: 历史文章\n---\n\n# 历史标题\n\n原有正文。\n';

function fixture(t) {
  const root = fs.mkdtempSync(join(tmpdir(), 'blog-content-test-'));
  const dirs = ['_posts', '_projects', '_data', '_includes', '_includes/templates', 'scripts'];
  const paths = new Set();
  for (const dir of dirs) fs.mkdirSync(join(root, dir));
  const write = (path, text) => {
    paths.add(path);
    fs.writeFileSync(join(root, path), text);
  };
  t.after(() => {
    for (const path of paths) fs.unlinkSync(join(root, path));
    for (const dir of dirs.slice().reverse()) fs.rmdirSync(join(root, dir));
    fs.rmdirSync(root);
  });
  write('_data/content_rules.yml', c.dump(db.rules));
  write('_data/series.yml', '{}\n');
  for (const type of db.rules.templates) {
    write('_includes/templates/' + type + '.md', '待删除的模板提示：' + type);
  }
  const digest = createHash('sha256').update(legacyPath + '\n' + legacyText).digest('hex');
  write('scripts/legacy.sha256', digest + '\r\n' + '0'.repeat(64) + '\r\n');
  return { write, run: () => spawnSync(process.execPath, [cli, 'check'], { cwd: root, encoding: 'utf8' }) };
}

test('旧文的 LF 与 CRLF 内容匹配同一历史指纹', t => {
  const { write, run } = fixture(t);
  for (const text of [legacyText, legacyText.replace(/\n/g, '\r\n')]) {
    write(legacyPath, text);
    const result = run();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.match(result.stdout, /已检查 1 篇文章/);
  }
});

test('旧文实质内容改变后恢复摘要与标题检查', t => {
  const { write, run } = fixture(t);
  write(legacyPath, legacyText.replace('原有正文', '修改后的正文'));
  const result = run();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /请填写摘要/);
  assert.match(result.stderr, /正文请从二级标题开始/);
});

test('新增文章不能复用旧文豁免且必须满足摘要与标题规范', t => {
  const { write, run } = fixture(t);
  const path = '_posts/2026-12-19-new.md';
  write(path, legacyText);
  let result = run();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /请填写摘要/);
  assert.match(result.stderr, /正文请从二级标题开始/);
  const summarized = legacyText.replace('title: 历史文章', 'title: 新增文章\ndescription: 这是一段说明文章主题、问题与结论的有效摘要。');
  write(path, summarized);
  result = run();
  assert.equal(result.status, 1);
  assert.doesNotMatch(result.stderr, /请填写摘要/);
  assert.match(result.stderr, /正文请从二级标题开始/);
  write(path, summarized.replace('# 历史标题', '<!--more-->\n\n## 正文标题'));
  result = run();
  assert.equal(result.status, 0, result.stderr);
});

test('use maximum order across gaps and reject wrong references', () => {
  assert.equal(post.series_order, 4);
  assert.equal(post.series, '案例 开发日志');
  assert.deepEqual(check(post), []);
  for (const invalid of [{ series_order: 3 }, { series_order: 0 }, { project: 'other' },
    { series: '错误' }, { description: '' }, { title: '' }]) {
    assert.ok(check({ ...post, ...invalid }).length);
  }
});

test('distinguish markdown headings from comments in code', () => {
  assert.ok(check(post, '# title').length);
  assert.deepEqual(check(post, '~~~sh\n# command\n~~~'), []);
  assert.ok(check(post, 'ghp_' + 'x'.repeat(35)).length);
});

test('reject duplicate YAML keys and retain nested project data', () => {
  assert.throws(() => c.parse('---\ntitle: a\ntitle: b\n---\n'));
  for (const dir of ['_posts', '_projects']) {
    for (const name of fs.readdirSync(dir).filter(n => n.endsWith('.md'))) {
      const doc = c.parse(fs.readFileSync(dir + '/' + name, 'utf8'));
      assert.deepEqual(c.load(c.dump(doc.meta)), doc.meta);
    }
  }
});

test('reject invalid project order, missing alt and full recommendation slots', () => {
  const item = { ...c.create(db, 'project', '新案例', 'new'), tagline: '用途', description: '摘要' };
  assert.deepEqual(c.check(db, item, '正文', true).errors, []);
  for (const invalid of [{ order: 1 }, { preview: '/a.png' }, { project: '../other' }]) {
    assert.ok(c.check(db, { ...item, ...invalid }, '正文', true).errors.length);
  }
  const full = { ...db, posts: Array(db.rules.maxPosts).fill({ featured: true }) };
  assert.ok(c.check(full, { ...post, featured: true, featured_order: 1 }, '正文', false).errors.length);
});
