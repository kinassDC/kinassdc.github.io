# 派小站 - Personal Blog

一个基于 Astro 构建的现代个人博客，采用内容优先的设计理念，专注于技术与生活的记录与分享。

## 新建一篇文章

### 1. 创建草稿

在博客仓库根目录运行（Windows PowerShell 和 Linux 终端都可以）。如果是第一次使用这个仓库，先运行 `npm ci` 安装依赖。

```bash
npm run new-post -- march-reading-notes "三月读书笔记" "生活"
```

命令会创建 **`src/content/blog/march-reading-notes/index.md`**，自动填好标题、北京时间日期和分类。第一个参数是文章的目录名，也是网址的一部分，只用小写字母、数字和短横线；第三个参数可省略，默认分类是「技术」。同名目录不会被覆盖。

### 2. 填摘要和正文

打开刚生成的 `index.md`。两条 `---` 之间是文章信息，第二条 `---` 下面写正文。已有 Obsidian 笔记的话，把正文复制到这里，别把原笔记顶部的 `---` 配置重复粘贴进来。

```markdown
---
title: "三月读书笔记"
pubDate: 2026-12-13
description: "记录这段时间读过的书和几点收获。"
category: "生活"
tags: ["阅读", "笔记"]
isDraft: true
# image: "https://img.paistar.site/blog/example-cover.jpg"
---

从这里开始写正文，可以直接用 Markdown 标题、列表和代码块。

## 读书心得
```

- **首页卡片封面**：可选。去掉 `image` 前面的 `#`，换成图床的公开直链。它不会自动出现在正文。
- **首页精选**：要把某篇文章置于首页精选，在它的文章头部加 `isFeatured: true`，并配置 `image`。多篇都标记时取发布日期最新的一篇；没有标记时取近期第一篇有封面的文章。
- **「逛逛派小站」**：根据文章已有分类和标签，从已发布文章中自动选出 AI、技术、生活各一篇最新的，使用文章的 `description` 作为导读。首页精选文章不会重复推荐，不需要维护单独的列表。
- **正文配图**：在正文要放图的位置写 `![图片说明](图片直链)`。Obsidian 的 `![[本地图片.png]]` 先换成这种标准 Markdown 写法，并使用公开图片直链。

### 3. 本地预览

运行 `npm run dev`，打开 [http://localhost:4321/blog/march-reading-notes/](http://localhost:4321/blog/march-reading-notes/)；把网址里的 `march-reading-notes` 换成你自己的目录名。草稿可以本地预览，不会生成正式页面，但仓库是公开的，**私人笔记和草稿不要推送到 GitHub**。

### 4. 确认后发布

确认正文没有私人内容，填好 `description`，把 `isDraft` 改为 `false`。先运行 `npm run build`，通过后再提交这篇文章。下面以示例目录为准，执行前确认你在 `main` 分支。

```bash
npm run build
git add -- src/content/blog/march-reading-notes/
git commit -m "发布三月读书笔记"
git push origin main
```

构建完成后会检查站内图片和 `img.paistar.site` 图床地址；如果缺图、返回非图片或网络暂时不可达，会在终端和 GitHub Actions 给出提示，不会阻止部署。也可以在构建后单独运行 `npm run check:images`。

推送后到仓库的 **Actions** 查看「Deploy to GitHub Pages」是否成功。成功后打开 `https://blog.paistar.site/blog/march-reading-notes/` 检查正文；首页卡片如果不在第一屏，可点「加载更多」。

## 技术栈

| 技术 | 版本 | 说明 |
|-----|------|-----|
| [Astro](https://astro.build) | 5.16.6 | 现代静态网站生成器 |
| [Tailwind CSS](https://tailwindcss.com) | 4.1.18 | 实用优先的 CSS 框架 |
| [TypeScript](https://www.typescriptlang.org) | - | 类型安全的 JavaScript |
| [Zod](https://zod.dev) | - | 数据验证库 |

## 项目架构

```
project1/
├── src/
│   ├── components/           # Astro 组件
│   │   ├── Nav.astro         # 顶部导航栏
│   │   └── Footer.astro      # 页脚组件
│   ├── content/              # 内容集合
│   │   ├── config.mjs        # Content Collections 配置
│   │   └── blog/             # 博客文章目录
│   │       ├── first_post/
│   │       ├── second_post/
│   │       └── ...
│   ├── layouts/              # 页面布局
│   │   └── MainLayout.astro  # 主布局模板
│   ├── lib/                  # 工具函数
│   │   └── blog.ts           # 博客数据处理
│   ├── pages/                # 路由页面
│   │   ├── index.astro       # 首页
│   │   ├── posts.astro       # 文章归档页
│   │   ├── about.astro       # 关于页
│   │   ├── blog/
│   │   │   └── [...slug].astro  # 博客详情页（动态路由）
│   │   └── api/
│   │       └── posts/
│   │           └── [page].json.ts  # 分页 API
│   └── styles/               # 全局样式
│       └── global.css        # Tailwind + 自定义样式
├── public/                   # 静态资源
│   ├── bg.png                # 背景图片
│   └── favicon.icon           # 网站图标
├── astro.config.mjs          # Astro 配置文件
├── package.json              # 项目依赖
└── tsconfig.json             # TypeScript 配置
```

## 核心模块

### 1. 内容管理 (Content Collections)

使用 Astro Content Collections 管理博客内容，配置文件位于 `src/content/config.mjs`：

```javascript
// 支持的 front matter 字段：
{
  title: string,          // 文章标题
  pubDate: Date,          // 发布日期
  description: string,    // 文章摘要
  tags: string[],         // 文章标签（可选）
  category: string,       // 文章分类
  isDraft: boolean,       // 是否为草稿（可选）
  isFeatured: boolean,    // 是否推荐为首页精选（可选，需要封面）
  image: string,          // 封面图 URL（可选）
}
```

### 2. 路由系统

| 路由 | 文件 | 功能 |
|------|------|------|
| `/` | `pages/index.astro` | 首页，展示文章列表 |
| `/posts` | `pages/posts.astro` | 文章归档页，按年份分组展示所有文章 |
| `/about` | `pages/about.astro` | 关于页，展示个人信息、兴趣和联系方式 |
| `/blog/:slug` | `pages/blog/[...slug].astro` | 博客详情页 |
| `/api/posts/:page` | `pages/api/posts/[page].json.ts` | 分页数据 API |

### 3. 数据处理

**`src/lib/blog.ts`** - 博客数据调度中心：

```typescript
// 获取精简后的博文列表（排除草稿，按日期倒序）
getLeanPosts(): Promise<Post[]>
```

### 4. 页面功能

#### 首页 (`/`)
- 英雄区域展示
- 分类快捷入口（技术/生活）
- 文章卡片列表
- 无限滚动/加载更多

#### 文章归档页 (`/posts`)
- 按年份分组展示所有文章
- 分类快捷筛选
- 标签云展示
- 响应式文章卡片设计

#### 关于页 (`/about`)
- 个人简介卡片
- 兴趣爱好展示（编程、音乐、摄影）
- 个人信念展示
- 联系方式（QQ、GitHub）

#### 博客详情页 (`/blog/:slug`)
- 面包屑导航
- 文章元信息（日期、阅读时间、分类、标签）
- Markdown 内容渲染
- 相关文章推荐（同分类）
- 社交分享按钮

### 5. UI 组件

| 组件 | 路径 | 描述 |
|------|------|------|
| Nav | `components/Nav.astro` | 顶部导航栏 |
| Footer | `components/Footer.astro` | 页脚信息 |
| MainLayout | `layouts/MainLayout.astro` | 统一页面布局，包含背景、回到顶部按钮 |

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:4321

### 构建生产版本

```bash
npm run build
```

输出目录：`dist/`

### 预览生产构建

```bash
npm run preview
```

## 特性

- 静态站点生成 (SSG)
- 响应式设计，支持移动端
- 无限滚动/分页加载
- 内容分类和标签系统
- 草稿功能
- 阅读时间估算
- 相关文章推荐
- SEO 优化
- TypeScript 类型安全

## License

MIT
