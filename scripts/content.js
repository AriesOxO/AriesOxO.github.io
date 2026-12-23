'use strict';
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { parseArgs } = require('node:util');
const { repository } = require('./releases');
const c = require('../admin/content');
const read = path => fs.readFileSync(path, 'utf8');
const hash = (path, text) => createHash('sha256')
  .update(path + '\n' + text.replace(/\r\n/g, '\n')).digest('hex');
const files = dir => fs.readdirSync(dir).filter(name => name.endsWith('.md'));
const config = name => c.load(read('_data/' + name + '.yml'));

function documents(dir) {
  return files(dir).map(name => {
    const path = dir + '/' + name;
    const raw = read(path);
    try {
      return { ...c.parse(raw), name, path, digest: hash(path, raw) };
    } catch {
      throw Error(path + ' 无法解析 YAML，请检查缩进、引号和重复键');
    }
  });
}

function generate(db, project) {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(3), allowPositionals: true,
    options: { type: { type: 'string' }, project: { type: 'string' }, slug: { type: 'string' } }
  });
  const id = project ? positionals.shift() : values.project;
  const title = positionals.join(' ').trim();
  if (!title || (project && !c.validId(id))) throw Error('请提供有效的标识和标题');
  const type = project ? 'project' : values.type || (id ? 'development-log' : 'article');
  if (!Object.hasOwn(db.templates, type) || (!project && type === 'project') ||
      (id && !project && type !== 'development-log')) throw Error('请检查类型与关联项目');
  const slug = values.slug ?? title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  if (!project && !/^[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*$/u.test(slug)) throw Error('请提供有效的 --slug');
  const path = project ? '_projects/' + id + '.md' : '_posts/' + c.today() + '-' + slug + '.md';
  const meta = c.create(db, type, title, id);
  const text = '---\n' + c.dump(meta) + '---\n\n' + db.templates[type];
  fs.writeFileSync(path, text, { flag: 'wx' });
  console.log(path);
}

function main() {
  const command = process.argv[2];
  const posts = documents('_posts');
  const projects = documents('_projects');
  const templates = {};
  const rules = config('content_rules');
  for (const type of rules.templates) {
    templates[type] = read('_includes/templates/' + type + '.md');
  }
  const db = {
    templates, rules, series: config('series'),
    posts: posts.map(p => p.meta), projects: projects.map(p => p.meta)
  };
  if (['post', 'project'].includes(command)) return generate(db, command === 'project');
  const project = command === 'projects';
  const group = project ? 'projects' : 'posts';
  // 只忽略换行格式差异；路径和实际内容未变的旧文才豁免摘要与一级标题检查。
  const legacy = new Set(read('scripts/legacy.sha256').trim().split(/\r?\n/));
  const docs = project ? projects : posts;
  for (const { meta, body, path, name, digest } of docs) {
    const others = { ...db, [group]: db[group].filter(p => p !== meta) };
    const { errors, warnings } = c.check(others, meta, body, project, project || !legacy.has(digest));
    if (project && repository(meta)) {
      const links = [meta.quick_link, ...(meta.steps || []).map(s => s.link),
        ...(meta.downloads || []).map(d => d.url)];
      if (links.some(url => /\/releases\/(tag|download)\//.test(url)) ||
          /当前版本为\s*\[?v?\d+\.\d+|\/releases\/download\//.test(body)) {
        errors.push('自动同步项目请使用 releases/latest，避免固定当前版本或下载链接');
      }
    }
    if (project && name !== meta.project + '.md') errors.push('文件名与项目标识不一致');
    if (!project && !/^\d{4}-\d{2}-\d{2}-.+\.md$/.test(name)) errors.push('文章名缺少日期或标识');
    if (errors.length) {
      console.error(path, errors.join('、'));
      process.exitCode = 1;
    }
    if (warnings.length && (project || !legacy.has(digest))) console.warn(path, warnings.join('、'));
  }
  if (project) {
    for (const key of Object.keys(db.series)) {
      if (!db.projects.some(p => p.project === key)) throw Error('系列配置缺少对应项目 ' + key);
    }
  }
  console.log('已检查', docs.length, project ? '个项目' : '篇文章');
}

try {
  main();
} catch (error) {
  console.error(error.code === 'EEXIST' ? '文件已存在，未覆盖' :
    error.name === 'YAMLException' ? '配置 YAML 无效' : error.message);
  process.exitCode = 1;
}
