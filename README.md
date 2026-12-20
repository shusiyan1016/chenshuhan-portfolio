# 陈舒涵 · 游戏策划作品集

一个以昆虫王国与游戏化效率为主题的游戏策划作品集网站。

主站：https://chenshuhan.cloud/\nGitHub Pages 备用地址：https://shusiyan1016.github.io/chenshuhan-portfolio/

## 主要项目

- 《事克螂王国》：AI 游戏化效率助手，包含世界观设定、角色设计与产品机制。
- 《我的室友是NPC》：叙事向游戏项目，包含世界观、人物关系与主线设计。
- 《开局一家小餐馆》：经营模拟游戏，包含核心系统、经济循环与可玩 Demo。
- 其他游戏拆解、研究与叙事作品。

## 02 / 《今天也很黏人》demo 项目专页

`works/shunian/index.html` 是作品集里的项目专页（单页路由 `#/works/shunian/index.html`）：

- 内容：项目速览、创作起点、世界观与人物、系统与交互、人设写法与完整 AI 指令、故事拆解、PV 与作品集 PDF、体验指南。
- 素材在 `assets/shunian/`：`pv.mp4`、`portfolio.pdf`、`ai-prompt.md`、`hero.webp`、封面、9 页 PDF 预览图 `pdf/page-01..09.webp`、8 张实机截图 `shots/*.webp`。
- 首页作品集 02 卡片进入该专页，专页首屏按钮可直接打开线上试玩；AI 指令支持复制全文与下载 `.md`。
- 修改页面源文件在工作区的 `demo/`（`body.html`、`styles.css`、`script.js`、`build-demo.mjs`），运行 `node demo/build-demo.mjs` 会把页面并入 `index.html` 并同步到 `portfolio-web`。注意构建脚本依赖未改动的首页 02 卡片标记，重复运行前先从 HEAD 恢复 `index.html`。

## 站点结构

- `index.html`：作品集入口
- `assets/`：页面内使用的图片、视频与音频资源
- `demo/`：可玩的《开局一家小餐馆》Demo
- `files/`：项目文档、报告与演示材料

## 说明

站点为纯静态网页，使用 HTML、CSS 与 JavaScript 构建，直接打开 `index.html` 或通过 GitHub Pages 访问即可。
