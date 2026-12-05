import { viteBundler } from "@vuepress/bundler-vite";
import { defineUserConfig } from "vuepress";
import { hopeTheme } from "vuepress-theme-hope";
import "dotenv/config";

import { encryptedPagesPlugin } from "./plugins/encrypted-pages";

// ---------------------------------------------------------------------------
// 娱乐场（/entertainment/）访问口令
// ---------------------------------------------------------------------------
// 该口令在构建期用于加密受保护页面的正文（AES-256-GCM，密钥由口令经
// PBKDF2-SHA256 派生），产物里只留密文与 KDF 参数；浏览器端用访问者输入的口令
// 派生出同一把密钥解密。实现见 plugins/encrypted-pages.ts 与 client.ts。
//
// 明文不进入仓库：本地构建由项目根目录的 .env 提供（.env 已写入 .gitignore），
// CI 构建由 GitHub Actions Secret 注入，二者都只存在于构建环境。
const ENTERTAINMENT_PASSWORD = process.env.ENTERTAINMENT_PASSWORD;

if (!ENTERTAINMENT_PASSWORD) {
  throw new Error(
    [
      "缺少环境变量 ENTERTAINMENT_PASSWORD（娱乐场访问口令），已终止构建。",
      "  本地构建：在项目根目录创建 .env，写入一行 ENTERTAINMENT_PASSWORD=你的口令",
      "  CI 构建：仓库 Settings → Secrets and variables → Actions → 新建 Secret，名称同上",
      "此处不放行是为了避免漏配时无法加密正文，从而把娱乐场内容以明文发布出去。",
    ].join("\n"),
  );
}

export default defineUserConfig({
  base: "/",

  bundler: viteBundler(),

  plugins: [
    // 构建期加密娱乐场正文，产物中只保留密文
    encryptedPagesPlugin({
      password: ENTERTAINMENT_PASSWORD,
      dir: "entertainment",
    }),
  ],

  lang: "zh-CN",
  title: "A-smile-cat",
  description: "A-smile-cat 的个人网站",

  // 霞鹜文楷字体
  head: [
    [
      "link",
      {
        rel: "stylesheet",
        href: "https://cdnjs.cloudflare.com/ajax/libs/lxgw-wenkai-screen-webfont/1.7.0/style.css",
        integrity:
          "sha512-A2sVEqmNCGCac7ji4czWLqCVSn28L0U5lSobS173H+gk+QTV6rH0EH0QEnYk5mz3KPRDmEr+GKM1hfdfLrsFpg==",
        crossorigin: "anonymous",
        referrerpolicy: "no-referrer",
      },
    ],
  ],

  theme: hopeTheme({
    // 站点域名：seo / sitemap / feed 插件依赖它生成 canonical 链接与 sitemap.xml
    hostname: "https://a-smile-cat.github.io",

    // 导航栏
    navbar: [
      { text: "快捷导航", link: "/navigation/", icon: "mdi:compass" },
      { text: "学习笔记", link: "/notes/", icon: "mdi:notebook-outline" },
      { text: "计算机知识库", link: "/blog/", icon: "mdi:book-open-variant" },
      { text: "AI 技术专栏", link: "/ai-tech/", icon: "mdi:robot-outline" },
      { text: "AI 应用技术专栏", link: "/ai-app/", icon: "mdi:application-brackets-outline" },
      { text: "研究中心", link: "/research/", icon: "mdi:flask-outline" },
      { text: "使用指南", link: "/guide/", icon: "mdi:map-marker-radius-outline" },
      { text: "娱乐场", link: "/entertainment/", icon: "mdi:gamepad-variant-outline" },
      { text: "关于我", link: "/about/", icon: "mdi:account-outline" },
    ],

    // 侧边栏（显式配置）
    // - 用数组形式 = 全站统一侧边栏，每个页面都显示同一套目录（对象形式则是按路径分块，访问哪显示哪）
    // - 一级分组顺序与 navbar 保持一致
    // - 只保留「一级分组 + 其下的实际页面/子分组」两层，不再有中间的包装分组；
    //   一级分组下只有一个同名同链接页面时，直接退化为普通链接（不再可展开）
    // - 「有子项的分组」不配 link：分组标题同时渲染成 <a> 与折叠按钮时，点击会
    //   既触发跳转又触发折叠切换，SPA 导航后展开状态被重置，表现为「点不开」；
    //   栏目落地页（/notes/ 等目录的 README）仍存在，由顶部导航栏直达
    // - 二级分组同样不配 link：对应目录页已由 plugins.catalog.exclude 排除，不再生成
    // - 可展开分组加 collapsible: true（否则 theme-hope 渲染成不可折叠的 <p>，永远全展开）
    // - 分组不配 expanded，默认收起，只显示顶层；点击标题展开/收起，进入某栏目时该分组自动展开
    //   （theme-hope 按 children 是否包含当前路由判定 active，不依赖分组自身 link）
    sidebar: [
        {
          text: "快捷导航",
          collapsible: true,
          children: [
            "/navigation/study.md",
            "/navigation/tools.md",
            "/navigation/community.md",
            "/navigation/magic-websites.md",
            "/navigation/maintenance-guide.md",
          ],
        },
        {
          text: "学习笔记",
          collapsible: true,
          children: [
            {
              text: "计算机体系结构",
              collapsible: true,
              children: [
                "/notes/computer-architecture/l01-overview-and-foundations.md",
                "/notes/computer-architecture/l02-single-cycle-datapath.md",
                "/notes/computer-architecture/l03-pipeline-and-scoreboarding.md",
                "/notes/computer-architecture/l04-tomasulo-rob-rename.md",
              ],
            },
            {
              text: "Python",
              collapsible: true,
              children: [
                "/notes/python/01-env-setup-basics.md",
                "/notes/python/02-code-style-and-ide.md",
                "/notes/python/venv-vs-conda-guide.md",
              ],
            },
          ],
        },
        {
          text: "计算机知识库",
          collapsible: true,
          children: [
            "/blog/从零到一：用书签管理器掌握 HTML CSS JS 三件套.md",
            "/blog/双系统时间相差8小时：硬件时钟UTC与本地时间之争.md",
          ],
        },
        {
          text: "AI 技术专栏",
          collapsible: true,
          children: [
            "/ai-tech/VLA与具身智能入门笔记.md",
            "/ai-tech/h3-ncnn-vulkan本地部署：3GB显存跑满血MiniMax-H3.md",
            "/ai-tech/EwokOS与KUDA：8年手搓的微内核系统与CUDA兼容层行不行.md",
          ],
        },
        {
          text: "AI 应用技术专栏",
          collapsible: true,
          children: [
            "/ai-app/llm-app-intro.md",
          ],
        },
        {
          text: "研究中心",
          collapsible: true,
          children: [
            {
              text: "科研基础",
              collapsible: true,
              children: [
                "/research/科研基础/科研基础入门01.md",
                "/research/科研基础/科研基础入门02.md",
                "/research/科研基础/科研基础入门03.md",
                "/research/科研基础/科研基础入门04.md",
                "/research/科研基础/科研基础入门05.md",
              ],
            },
            {
              text: "具身智能与 VLA",
              collapsible: true,
              children: [
                "/research/vla/asyncvla-explained.md",
                "/research/vla/vlash-explained.md",
                "/research/vla/go2-edu-guide.md",
                "/research/vla/dds-middleware.md",
              ],
            },
            {
              text: "数据提取",
              collapsible: true,
              children: [
                "/research/data-extract/X平台科技新闻自动检索方案调研.md",
              ],
            },
          ],
        },
        {
          text: "使用指南",
          collapsible: true,
          children: [
            "/guide/github-pages-deploy.md",
            "/guide/template-guide.md",
          ],
        },
        {
          text: "娱乐场",
          collapsible: true,
          children: [
            "/entertainment/enter1.md",
          ],
        },
        { text: "关于我", link: "/about/" },
    ],

    // 图标资源（Iconify，供 navbar 图标与 FontIcon 使用）
    iconAssets: "iconify",

    // 社交链接
    social: [
      {
        icon: "github",
        link: "https://github.com/A-smile-cat",
      },
    ],

    // 页脚
    footer:
      'Powered by <a href="https://v2.vuepress.vuejs.org/zh/" target="_blank"> VuePress </a> | Theme <a href="https://theme-hope.vuejs.press/zh/" target="_blank"> Hope </a>',
    displayFooter: true,
    copyright: "Copyright © 2024 - present A-smile-cat",

    // 博客配置
    blog: {
      name: "A-smile-cat",
      description: "热爱技术的开发者",
      intro: "/about/",
      medias: {
        GitHub: "https://github.com/A-smile-cat",
      },
    },

    // 加密（可选）
    // 已改用 plugins/encrypted-pages.ts：构建期加密正文、产物只留密文，
    // 比主题自带的 encrypt 门禁更彻底（门禁只是不显示，正文仍在源码里）。
    // 因此这里不再配置 theme.encrypt。

    // Markdown 容器提示框（::: note / tip / warning / danger / info / important / caution）
    // 主题默认不开这一项，必须显式打开；否则 ::: 语法不会被解析，会原样显示在页面上。
    markdown: {
      hint: true,
    },

    // Markdown 增强
    plugins: {
      // SEO：为每个页面注入 meta 描述、Open Graph、canonical 链接等，
      // 提升搜索引擎（Google/Bing/百度）的收录与排名效果
      seo: true,
      // 站点地图：生成 sitemap.xml，供搜索站长平台（Google Search Console 等）提交
      sitemap: true,
      // 注册卡片组件，供导航页使用
      components: {
        components: ["Badge", "VPCard"],
      },
      blog: true,
      // 目录插件：默认会为「没有 README 的目录」自动生成一个目录页（标题取自文件夹名）。
      // 侧边栏的分组只做展开/折叠、不跳转，不需要这类落地页，因此排除这几处子目录。
      // 注意「科研基础」目录名是中文，插件匹配的是 page.path（非 ASCII 会被百分号编码），
      // 所以这里同时给出原文与编码两种写法。
      catalog: {
        exclude: [
          /^\/research\/(vla|data-extract)\//,
          /^\/research\/(科研基础|%E7%A7%91%E7%A0%94%E5%9F%BA%E7%A1%80)\//,
          /^\/notes\/computer-architecture\//,
        ],
      },
      // 贡献者列表来自 git 提交记录，而提交里带有 AI 协作署名
      // （Co-Authored-By: Claude Opus 5 (1M context) / AtomCode …），插件会把它们
      // 一并算作贡献者。这里按名字与邮箱把这类署名过滤掉，只保留真实贡献者。
      git: {
        contributors: {
          transform: (contributors) =>
            contributors.filter(
              (contributor) =>
                !/^(Claude|AtomCode)\b/i.test(contributor.name) &&
                !/noreply@(anthropic|atomgit)\.com$/i.test(contributor.email),
            ),
        },
      },
      mdEnhance: {
        align: true,
        attrs: true,
        chart: true,
        codetabs: true,
        component: true,
        demo: true,
        echarts: true,
        figure: true,
        flowchart: true,
        gfm: true,
        imgLazyload: true,
        imgSize: true,
        include: true,
        mark: true,
        markmap: true,
        mermaid: true,
        playground: {
          presets: ["ts", "vue"],
        },
        presentation: ["highlight", "math", "search", "notes", "zoom"],
        stylize: [
          {
            matcher: "Recommended",
            replacer: ({ tag }) => {
              if (tag === "em")
                return {
                  tag: "Badge",
                  attrs: { type: "tip" },
                  content: "Recommended",
                };
            },
          },
        ],
        sub: true,
        sup: true,
        tabs: true,
        vPre: true,
        vuePlayground: true,
      },
    },
  }),
});
