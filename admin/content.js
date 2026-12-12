// Shared by the editor and CLI. Keep dates as strings across YAML round trips.
const BlogContent = (function (yaml) {
  'use strict';
  const schema = yaml.JSON_SCHEMA;
  const load = text => yaml.safeLoad(text, { schema });
  const dump = data => yaml.safeDump(data, { schema, lineWidth: -1 });
  const today = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  const validId = id => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id || '');
  const positive = n => Number.isSafeInteger(n) && n > 0;

  function parse(text) {
    const match = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/);
    if (!match) throw Error('缺少 YAML 头');
    const meta = load(match[1]);
    if (!meta || typeof meta !== 'object' || Array.isArray(meta)) throw Error('元数据格式错误');
    return { meta, body: match[2] };
  }

  function seriesFor(db, id) {
    const item = db.projects.find(p => p.project === id);
    if (!item) throw Error('关联项目不存在');
    const config = db.series[id] || {};
    const orders = db.posts.filter(p => p.project === id).map(p => p.series_order);
    return {
      series: config.name || item.title + ' 开发日志',
      series_order: Math.max(0, ...orders) + 1,
      tags: config.tags || item.tags || []
    };
  }

  function create(db, type, title, project) {
    const base = { layout: 'article', title, description: '', tags: [] };
    if (type === 'project') {
      return { ...base, layout: 'project', project, tagline: '',
        order: Math.max(0, ...db.projects.map(p => p.order)) + 1 };
    }
    if (type === 'development-log') {
      return { ...base, type, category: '开发记录', project, ...seriesFor(db, project) };
    }
    return { ...base, type };
  }

  function check(db, meta, body, project, strict = true) {
    const errors = [];
    const warnings = [];
    const rules = db.rules;
    const items = project ? db.projects : db.posts;
    const id = meta.project;
    const field = project ? 'order' : 'featured_order';
    const missing = key => typeof meta[key] !== 'string' || !meta[key].trim();
    if (strict) {
      if (!project && meta.type && (!rules.templates.includes(meta.type) || meta.type === 'project')) errors.push('文章类型无效');
      if (missing('title')) errors.push('请填写标题');
      if (missing('description')) errors.push('请填写摘要');
      else if (meta.description.length < 20 || meta.description.length > 160) warnings.push('摘要建议 20 到 160 字');
      if (meta.layout && meta.layout !== (project ? 'project' : 'article')) errors.push('布局不匹配');
      const prose = body.replace(/^ {0,3}(\x60{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*$/gm, '');
      if (/^ {0,3}#\s|<h1\b/im.test(prose)) errors.push('正文请从二级标题开始');
      if (!body.replace(/<!--[\s\S]*?-->/g, '').replace(/^#+ .*$/gm, '').trim()) errors.push('请填写正文');
      if (Object.values(db.templates).some(t => body.includes(t.split('\n')[0]))) errors.push('请删除模板提示');
      if (!project && !body.includes('<!--more-->')) warnings.push('建议在引言后加入摘要分隔符');
      const tags = Array.isArray(meta.tags) ? meta.tags : [];
      if (tags.length < rules.minTags || tags.length > rules.maxTags) warnings.push('请核对标签数量');
      for (const tag of tags) {
        const canonical = rules.tags.find(t => t.toLowerCase() === String(tag).toLowerCase());
        if (canonical && canonical !== tag) warnings.push('建议使用 ' + canonical);
      }
      const normalize = title => String(title).replace(/[\p{P}\s]/gu, '').toLowerCase();
      if (items.some(p => normalize(p.title) === normalize(meta.title))) warnings.push('已有相近标题，请检查是否重复');
      if (/!\[.*?\]\(https?:|<img[^>]+src=["']https?:/i.test(body)) warnings.push('外部图片请确认可用性和授权');
      if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{30,}|github_pat_[\w]{40,}|open\.feishu\.cn\/open-apis\/bot\/v2\/hook\/[\da-f-]{30,}|sk-[\w-]{30,}/i.test(body + JSON.stringify(meta))) errors.push('疑似包含凭据，请移除并核查');
    }
    if (project) {
      if (!validId(id)) errors.push('项目标识请用小写英文、数字和短横线');
      if (!positive(meta.order) || items.some(p => p.order === meta.order)) errors.push('项目排序必须是唯一正整数');
      if (missing('tagline')) errors.push('请填写项目简介');
      if (meta.preview && missing('preview_alt')) errors.push('预览图需要替代文本');
      if (meta.simulated && missing('preview_caption')) errors.push('请在图注说明模拟数据');
      if (!meta.preview && !meta.demo) warnings.push('可添加项目预览图');
      if (meta.quick_link && !/^(#.+|\/[^/]|https:\/\/)/.test(meta.quick_link)) errors.push('请核对快速入口');
    } else if (id || meta.series || meta.series_order != null || meta.type === 'development-log') {
      if (!db.projects.some(p => p.project === id)) errors.push('关联项目不存在');
      else if (meta.series !== seriesFor(db, id).series) errors.push('系列名称与项目不符');
      if (!positive(meta.series_order) || items.some(p => p.project === id && p.series_order === meta.series_order)) errors.push('系列篇序必须是唯一正整数');
    }
    if (meta.featured) {
      const picks = items.filter(p => p.featured);
      if (picks.length >= (project ? rules.maxProjects : rules.maxPosts)) errors.push('首页精选已满');
      if (!positive(meta[field]) || picks.some(p => p[field] === meta[field])) errors.push('精选排序必须是唯一正整数');
    }
    return { errors, warnings };
  }
  return { load, dump, parse, create, seriesFor, check, today, validId };
})(typeof module === 'object' ? require('./vendor/js-yaml.min.js') : window.jsyaml);

if (typeof module === 'object') module.exports = BlogContent;
