# 陈舒涵 · 游戏策划作品集

一个以昆虫王国与游戏化效率为主题的游戏策划作品集网站。

主站：https://chenshuhan.cloud/\nGitHub Pages 备用地址：https://shusiyan1016.github.io/chenshuhan-portfolio/

## 主要项目

- 《事克螂王国》：AI 游戏化效率助手，包含世界观设定、角色设计与产品机制。
- 《我的室友是NPC》：叙事向游戏项目，包含世界观、人物关系与主线设计。
- 《开局一家小餐馆》：经营模拟游戏，包含核心系统、经济循环与可玩 Demo。
- 其他游戏拆解、研究与叙事作品。

## 03 / 《愿境》世界观设定集

- `works/narrative/index.html`（世界观设计）已加入《愿境》条目。
- `works/yuanjing.html` 是读者页：三大部分、十章，收录源文档全部正文；两张表改为卡片式表格。
- 页面视觉与作品集统一为黑白黄蓝体系：真实场景图嵌入 04 玩家视角、05 回应者、07 高维管理局与五个单元故事；关键句和单元故事开场白使用引号加重框（`yj-pull` / `yj-story-question`）。
- 封面与封底按六张图中「倒数第六张」作为固定封面，后五张在右侧自动轮播；轮播逻辑在 `portfolio-study/yuanjing-carousel.js`。
- `assets/yuanjing/` 保存 `cover.webp`、`back-01…05.webp`、`bureau.webp`、`responder.webp`、`reality.webp`、`hero.webp`、`story-*.webp` 与 3 张设定图。

## 阅读浏览统计

- 顶部暗色栏的「阅读浏览量」可点击，打开「阅读浏览记录」：累计阅读、最近 7 天每日次数，以及任选一天的每 2 小时时段次数。
- 累计量来自不蒜子；每日 / 时段明细由 Abacus 计数，每次页面渲染记 1 次，按北京时间统计，只记录次数与时间，不采集访客身份。
- 源文件：`portfolio-study/reading-stats.js`、`reading-stats.css`，以脚本和样式形式嵌入 `index.html`。

## 02 / 《今天也很黏人》demo 项目专页

`works/shunian/index.html` 是作品集里的项目专页（单页路由 `#/works/shunian/index.html`）：

- 版式沿用作品集既有的 reader / article 模板：左侧「导览目录」、正文标题层级、黄色标签、黑线分隔、图片放大弹层；不再使用单独设计的深色首屏。
- 内容：项目速览、创作起点、世界观与人物、系统与交互、人设写法、完整 AI 角色指令（可展开阅读）、一把伞的距离（三次选择 + 剧情全文可展开阅读）、PV 与作品集 PDF、体验指南与版本。
- 素材在 `assets/shunian/`：`pv.mp4`、`portfolio.pdf`、`ai-prompt.md`、PV 封面 `pv-cover.webp`、9 页 PDF 预览图 `pdf/page-01..09.webp`、8 张实机截图 `shots/*.webp`。
- 首页作品集 02 卡片进入该专页，专页首屏按钮可直接打开线上试玩；完整 AI 指令与剧情全文都使用同一套黄色「展开阅读」按钮，展开后为可滚动阅读框。
- 页面源文件在工作区的 `portfolio-study/shunian-page/`（`body.html`、`styles.css`、`counter.js`、`story-script.html`、`build-demo.mjs`、`make_story.mjs`、`apply-essay.mjs`、`essay-body.html`、`writing-body.html`）。当前仓库的 `index.html` 已是合并结果；需要从源重新构建时，先取合并前基线 `bfeda08` 的 `index.html`，再依次运行 `node portfolio-study/shunian-page/build-demo.mjs` 与 `node portfolio-study/shunian-page/apply-essay.mjs`（脚本会把 02 卡片改为内链、并入专页、把顶部计数改为不蒜子主计数 + Abacus 备用，并同步到 `portfolio-web`）。
- 顶部「阅读浏览量」：主计数用不蒜子（`busuanzi.ibruce.info`，JSONP），失败时回退 Abacus；最近一次数字缓存在 localStorage。

## 游戏拆解 / 《代号鸢》专题

- `works/yuan.html`：完整专题版读者页，沿用 reader 版式与「导览目录」，收录 9 章 38 节、28 张图、9 张表；顶部和文末都有「下载专题版原文档（.docx）」按钮。导览目录按章折叠：默认只显示九章标题，点开某一章后才显示该章子标题。
- `assets/yuanyuan/`：28 张图（WebP，共约 1.1MB，按宽图 1600px / 立绘 700px 压缩）；`files/代号鸢_游戏文案与叙事设计拆解_陈舒涵_专题版.docx` 为原文档下载。
- `works/research/index.html` 的《代号鸢》条目已改为「专题版 · 2026.12」，链接仍指向 `works/yuan.html?from=research`。游戏拆解分类现在只保留这一项；原《乙女游戏剧情拆解与玩家反馈》条目、页面及入口链接已移除。首页 01「游戏拆解」卡片小字改为「《代号鸢》游戏文案与叙事设计拆解 · 专题版」，不再显示「进行中」与「乙女剧情解读」。
- 源文件在工作区的 `portfolio-study/yuanyuan-page/`：`build_yuan.py`（docx → 图片 + `yuan-body.html`）、`apply_yuan.mjs`（并入页面、更新分类与下载文件）、`yuan-body.html`。

## 随笔/二创

- `works/writing/index.html`：分类页，列出二创随笔《如流星划过》。
- `works/ruxing.html`：读者页（带导览目录），收录从图片提取的《恋与深空》沈星回「国王卡」二创随笔全文，约 1,834 字；`essay-body.html` 是可编辑源文件。

## 站点结构

- `index.html`：作品集入口
- `assets/`：页面内使用的图片、视频与音频资源
- `demo/`：可玩的《开局一家小餐馆》Demo
- `files/`：项目文档、报告与演示材料

## 说明

站点为纯静态网页，使用 HTML、CSS 与 JavaScript 构建，直接打开 `index.html` 或通过 GitHub Pages 访问即可。
