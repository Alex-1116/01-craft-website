# 雅致工艺品 (BBT Craft) 

这是一个基于 [Next.js](https://nextjs.org) (App Router) 构建的东方美学工艺品电商展示平台，旨在为您甄选精简、精美、易用的传统工艺好物。

## 🏗 项目架构与目录结构

本项目采用 Next.js 14/15 App Router + TypeScript + React + Tailwind CSS + Shadcn-ui + React Table 5.0 架构，并利用 **Route Groups** (路由组) 来优雅地解决不同页面的布局差异问题。

```text
src/
├── app/
│   ├── (admin)/               # 后台管理系统路由组
│   │   ├── admin/             # /admin - 后台控制台
│   │   └── layout.tsx         # 后台专属布局 (包含侧边栏导航)
│   │
│   ├── (center)/              # 用户中心/认证路由组
│   │   ├── login/             # /login - 登录页
│   │   ├── register/          # /register - 注册页
│   │   └── layout.tsx         # 认证页面极简布局
│   │
│   ├── (client)/              # C端用户前台路由组
│   │   ├── (immersive)/       # 沉浸式图文路由组 (无 Footer)
│   │   │   ├── checkout/      # /checkout - 结账页
│   │   │   ├── products/[id]/ # /products/[id] - 商品详情页 (全屏图文体验)
│   │   │   └── layout.tsx     # 沉浸式布局: 仅渲染 <Header>，不渲染 <Footer>
│   │   │
│   │   ├── (main)/            # 常规 C 端路由组 (带 Footer)
│   │   │   ├── orders/        # /orders - 订单列表页
│   │   │   ├── page.tsx       # / - 首页 (商品列表)
│   │   │   └── layout.tsx     # 常规布局: 渲染 <Header> + <Footer>
│   │
│   ├── api/                   # Next.js API 路由 (例如: /api/upload)
│   ├── globals.css            # 全局 CSS 样式 (包含针对富文本的定制化覆盖)
│   └── layout.tsx             # Root Layout (根布局，包含 Providers 和字体配置)
│
├── components/                # React UI 组件库
│   ├── admin/                 # 后台管理相关业务组件 (如图表、图片上传区域)
│   ├── basics/                # 基础/原子组件 (如图片占位、主题切换)
│   ├── business/              # 复杂的业务组件 (如商品信息卡片、轮播图)
│   ├── layouts/               # 布局类组件 (Header、Footer、侧边栏)
│   └── ui/                    # 基础 UI 库 (基于 shadcn-ui + Base UI 封装)
│
├── libs/                      # 工具函数与共享逻辑 (如 utils.ts)
├── services/                  # 业务逻辑与数据库服务层 (Service Layer 模式)
└── prisma/                    # Prisma ORM 数据模型与迁移文件
```

### 💡 架构设计亮点

1. **路由组隔离布局 (Route Groups)**: 
   利用 `(client)/(immersive)` 和 `(client)/(main)` 将“需要 Footer 的页面”与“需要沉浸式全屏展示的页面”从文件目录层面物理隔离，保持了 `<Footer>` 组件的纯净性 (Server Component)，无需在组件内编写繁琐的路由判断逻辑。
2. **东方美学 UI 设计**:
   基于 Tailwind CSS，全局采用 `font-serif`、`tracking-widest` 等排版策略，配合沉底悬浮交互、毛玻璃背景，打造精致的视觉体验。
3. **富文本与响应式图片**:
   在全局 `globals.css` 中设计了 `.prose-product` 专属修饰符，强制清除了 Tailwind `prose` 插件对图片的默认边距和圆角限制，实现了商品详情长图 100% 撑满屏幕的无缝沉浸式体验。
4. **Service Layer 架构**:
   数据库操作逻辑全部封装在 `src/services/` 目录下，Server Actions 和 API 路由仅负责接收请求和调用 Service，实现了数据层与表现层的解耦。

---

## 🚀 Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## theme
[ZippyStarter Shadcn UI Theme Generator](https://zippystarter.com/tools/shadcn-ui-theme-generator)
[Realtime Colors](https://www.realtimecolors.com/?colors=050315-fbfbfe-2f27ce-dedcff-433bff&fonts=Inter-Inter)
[10,000+ Themes for shadcn/ui](https://ui.jln.dev/)
[Radix Colors](https://www.radix-ui.com/colors)


