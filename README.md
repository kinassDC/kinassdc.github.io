# 派小站 - Personal Blog

一个基于 Astro 构建的现代个人博客，采用内容优先的设计理念，专注于技术与生活的记录与分享。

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

## 添加新文章

在仓库根目录运行（Windows PowerShell 和 Linux 终端都可用）：

```bash
npm run new-post -- my-reading-notes "我的读书笔记" "生活"
```

命令会创建 `src/content/blog/my-reading-notes/index.md`，预填标题、北京时间日期、分类和草稿状态。目录名用小写字母、数字和短横线；不写分类时默认为「技术」。重复执行不会覆盖旧文章。

1. 填写 `description` 和正文，标签与封面按需填写。首页卡片封面填在 `image` 字段；正文配图请在正文里用 `![图片说明](公开图片直链)` 单独插入。封面不会自动显示在文章正文页。
2. 运行 `npm run dev`，直接打开 `/blog/my-reading-notes/` 预览草稿。草稿不会出现在正式站点；但仓库是公开的，私密草稿不要推送。
3. 准备好后把 `isDraft` 改为 `false`，运行 `npm run build`，然后提交并推送到 `main`。GitHub Pages 会先运行同样的构建检查，文章字段不符合要求时会停止部署。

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
