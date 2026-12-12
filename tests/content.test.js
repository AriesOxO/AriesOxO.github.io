const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const c = require('../admin/content');
const db = {
  projects: [{ project: 'demo', title: '案例', order: 1 }],
  posts: [{ project: 'demo', series_order: 3, title: '旧文' }],
  rules: c.load(fs.readFileSync('_data/content_rules.yml', 'utf8')),
  series: {}, templates: {}
};
const post = { ...c.create(db, 'development-log', '开发', 'demo'), description: '摘要' };
const check = (meta, text = '正文') => c.check(db, meta, text, false).errors;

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
