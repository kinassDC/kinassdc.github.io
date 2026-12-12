import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const site = 'https://blog.paistar.site';
const imageHost = 'https://img.paistar.site';
const refs = new Map();
let warnings = 0;

function warn(message) {
  warnings++;
  if (process.env.GITHUB_ACTIONS === 'true') {
    console.warn('::warning::' + message.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A'));
  } else {
    console.warn('[图片检查] ' + message);
  }
}

function record(src, page) {
  if (!src || /^(?:data:|blob:|#)/i.test(src)) return;
  let url;
  try {
    url = new URL(src.replaceAll('&amp;', '&'), new URL(page, site));
  } catch {
    warn(page + ' 图片地址无效：' + src);
    return;
  }
  if (url.origin !== site && url.origin !== imageHost) return;
  url.hash = '';
  if (url.origin === site) url.search = '';
  if (!refs.has(url.href)) refs.set(url.href, new Set());
  refs.get(url.href).add(page);
}

async function scan(dir, relativeDir = '') {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = relativeDir + entry.name;
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      await scan(path, rel + '/');
    } else if (entry.isFile() && rel.endsWith('.html')) {
      const page = '/' + rel.replace(/index\.html$/, '');
      const html = await readFile(path, 'utf8');
      for (const image of html.matchAll(/<img\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
        const attr = image[0].match(/\ssrc=(?:"([^"]*)"|'([^']*)')/i);
        if (attr) record(attr[1] ?? attr[2], page);
      }
    } else if (entry.isFile() && /^api\/posts\/\d+\.json$/.test(rel)) {
      const { posts } = JSON.parse(await readFile(path, 'utf8'));
      for (const post of posts) record(post.image, '/blog/' + post.slug + '/（首页卡片）');
    }
  }
}

function sources(pages) {
  const shown = [...pages].slice(0, 3).join('、');
  return pages.size > 3 ? shown + ' 等' : shown;
}

async function inspect(href, pages, overall) {
  const url = new URL(href);
  const location = sources(pages);
  if (url.origin === site) {
    let filename;
    try {
      filename = resolve(dist, '.' + decodeURIComponent(url.pathname));
      if (!filename.startsWith(dist + sep) || !(await stat(filename)).isFile()) throw new Error();
    } catch {
      warn(location + '：本地图不存在 ' + url.pathname);
    }
    return;
  }
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.any([overall, AbortSignal.timeout(4500)]),
    });
    if (!response.ok) {
      warn(location + '：图床返回 HTTP ' + response.status + '，' + href);
    } else if (!response.headers.get('content-type')?.toLowerCase().startsWith('image/')) {
      warn(location + '：图床响应不是图片，' + href);
    }
  } catch {
    warn(location + '：图床暂时无法验证，' + href);
  }
}

await scan(dist);
const queue = [...refs];
const overall = AbortSignal.timeout(14000);
await Promise.all(Array.from({ length: Math.min(queue.length, 4) }, async () => {
  while (queue.length) {
    const [href, pages] = queue.pop();
    await inspect(href, pages, overall);
  }
}));
console.log('[图片检查] ' + refs.size + ' 个本地或图床地址，' + warnings + ' 条提示。图片提示不会阻断部署。');
