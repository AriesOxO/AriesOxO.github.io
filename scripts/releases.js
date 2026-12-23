'use strict';

const fs = require('node:fs');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { setTimeout: wait } = require('node:timers/promises');
const { parse, load } = require('../admin/content');
const read = path => fs.readFileSync(path, 'utf8');
const file = '_data/project_releases.json';

function repository(meta) {
  if (meta.release_sync === false) return;
  return /^https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/?$/i.exec(meta.repo)?.[1];
}

async function api(path) {
  const { stdout } = await promisify(execFile)('gh', ['api', 'repos/' + path],
    { timeout: 15000, maxBuffer: 8 * 1024 * 1024, windowsHide: true });
  return JSON.parse(stdout);
}

function summary(body = '') {
  const lines = (body || '').split(/\r?\n/).map(line => line
    .replace(/^[-*#\s]+/, '').replace(/[*\x60]/g, '').trim());
  return lines.find(line => line.length >= 12 && line.length <= 150 &&
    !/[<>\[\]]|https?:|~~/.test(line) &&
    line.match(/\p{Script=Han}/gu)?.length >= 4) || '';
}

function stable(item) {
  return item.published_at && !item.draft && !item.prerelease && item.tag_name;
}

async function release(repo, get = api) {
  const info = await get(repo);
  if (info.private !== false) return null;
  const base = repo + '/releases';
  const latest = await get(base + '/latest').catch(error => {
    if (error.stderr?.includes('HTTP 404')) return null;
    throw error;
  });
  if (!latest) return null;
  if (!stable(latest)) throw Error('正式版信息异常');
  const recent = await get(base + '?per_page=10');
  const history = [latest, ...recent.filter(item =>
    stable(item) && item.id !== latest.id)].slice(0, 4).map(item => ({
    tag: item.tag_name, date: new Date(item.published_at).toLocaleDateString('sv-SE', {
      timeZone: 'Asia/Shanghai'
    }),
    title: summary(item.body) || item.name || item.tag_name,
    url: item.html_url
  }));
  const assets = latest.assets.filter(asset => asset.state === 'uploaded')
    .map(asset => ({ name: asset.name, url: asset.browser_download_url }));
  return { repo, history, assets };
}

function valid(data, repo) {
  const base = 'https://github.com/' + repo + '/releases/';
  return data?.repo === repo && Array.isArray(data.history) &&
    data.history.length && data.history.every(item =>
      item.url?.startsWith(base + 'tag/') && item.tag && Date.parse(item.date)) &&
    Array.isArray(data.assets) &&
    data.assets.every(asset => asset.url?.startsWith(base + 'download/'));
}

async function sync(projects, previous, get = release) {
  const result = {};
  for (const meta of projects) {
    const repo = repository(meta);
    if (!repo) continue;
    const id = meta.project;
    try {
      const data = await get(repo);
      if (!data) continue;
      if (!valid(data, repo)) throw Error('发布链接不匹配');
      result[id] = data;
      console.log(id, data.history[0].tag, data.assets.length, '个附件');
    } catch {
      if (valid(previous[id], repo)) result[id] = previous[id];
      console.warn('::warning::' + id + ' 查询失败，沿用' +
        (result[id] ? '上次发布数据' : '页面配置'));
    }
  }
  return result;
}

async function previousData() {
  if (!process.env.GITHUB_ACTIONS) {
    return fs.existsSync(file) ? JSON.parse(read(file)) : {};
  }
  const url = new URL('/project-releases.json', load(read('_config.yml')).url);
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (response.status === 404) return {};
  if (!response.ok) throw Error('无法读取线上版本记录');
  const data = await response.json();
  if (!data || typeof data !== 'object') throw Error('线上版本记录格式错误');
  return data;
}

async function retry(fn) {
  try { return await fn(); } catch {
    await wait(1500);
    return fn();
  }
}

function shouldBuild(event, data, previous) {
  return event !== 'schedule' || JSON.stringify(data) !== JSON.stringify(previous);
}

async function main() {
  const projects = fs.readdirSync('_projects').filter(name => name.endsWith('.md'))
    .map(name => parse(read('_projects/' + name)).meta);
  const previous = await retry(previousData).catch(() => {
    console.warn('::warning::无法读取上次记录，将从公开仓库重新获取');
    return {};
  });
  const data = await sync(projects, previous, repo => retry(() => release(repo)));
  const json = JSON.stringify(data);
  fs.writeFileSync(file, json + '\n');
  const build = shouldBuild(process.env.GITHUB_EVENT_NAME, data, previous);
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, 'build=' + build + '\n');
  }
}

module.exports = { repository, release, sync, shouldBuild };
if (require.main === module) main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
