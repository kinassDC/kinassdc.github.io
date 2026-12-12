import { mkdir, writeFile } from 'node:fs/promises';

const usage = 'npm run new-post -- <英文-slug> "文章标题" ["分类"]';

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log(usage);
    return;
  }

  const [slug, rawTitle, rawCategory = '技术'] = args;
  if (
    args.length < 2 || args.length > 3 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    /^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(slug) ||
    slug.length > 80 || !rawTitle.trim() || !rawCategory.trim()
  ) {
    throw new Error('请填写有效的目录名和文章标题。目录名只能用小写字母、数字和短横线。');
  }

  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const date = ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
  const dir = new URL('../src/content/blog/' + slug + '/', import.meta.url);
  try {
    await mkdir(dir);
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error('文章目录已存在，不会覆盖：' + slug);
    throw error;
  }

  const content = [
    '---',
    'title: ' + JSON.stringify(rawTitle.trim()),
    'pubDate: ' + date,
    'description: ""',
    'category: ' + JSON.stringify(rawCategory.trim()),
    'tags: []',
    'isDraft: true',
    '# image: "https://img.paistar.site/blog/your-cover.jpg"',
    '---',
    '',
    '',
  ].join('\n');
  await writeFile(new URL('index.md', dir), content, { encoding: 'utf8', flag: 'wx' });
  console.log('已创建草稿：src/content/blog/' + slug + '/index.md');
  console.log('写完正文、填写摘要后，将 isDraft 改为 false，再运行 npm run build。');
}

main().catch(error => {
  console.error(error.message);
  console.error('用法：' + usage);
  process.exitCode = 1;
});
