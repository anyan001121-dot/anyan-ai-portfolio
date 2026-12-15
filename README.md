# 安颜的放映室

个人主页的 D 版。首页用 Three.js 绘制放映机和小安，项目区展示 3 个精选作品和 6 个其他项目。共 9 个项目，其中 AI 与产品 5 个，数据与研究 4 个。

## 本地预览与构建

使用 Node.js 22.13 或更高版本，在项目目录安装锁定的依赖，再启动与 GitHub Pages 相同的入口。

```bash
npm ci
npx vite --config vite.github-pages.config.ts
```

构建和检查可分别执行以下命令。

```bash
npm run build:pages
npm run lint
npx tsc --noEmit --incremental false
node scripts/preview.mjs
```

- GitHub Pages 静态文件在 `pages-dist/`，线上路径前缀为 `/anyan-ai-portfolio/`。
- 离线版在 `outputs/AnYan.html`，可直接在浏览器打开。它把脚本、样式和图片打包在一起，因此文件比线上首屏大。外部应用和 GitHub 链接需要联网。
- 仓库保留原本的 GitHub Actions 配置。推送到 main 会触发发布。

## 放映机

首次直接访问时静音播放约 3.65 秒。光圈打开后依次出现万神殿穹顶、冬日海岸和挥手的小安。随时可以滚动、按 Esc 或点「跳过开场」。同一标签页再次访问、使用页面锚点或启用减少动态效果时，直接显示首屏。

- 横向拖动观察机身，松手回正。点旋钮、橘色按键或下方箭头换台。键盘聚焦放映机后可用左右方向键。
- 点屏幕或频道名打开内容。四个频道依次通往关于、Video Evidence Agent、FocusFlow 和旅行相册。
- 浏览器支持 WebGL 2 时实时渲染。如果不支持，使用模型渲染出的静态图，保留频道与项目入口。
- 下滚后小安使用同一模型的静帧，桌面端停靠右下角，手机端停靠在导航栏内。可以拖动、收起、导航或随机选一个项目。

建模代码在 `app/projector.ts`、`app/model-kit.ts`、`app/xiao-an.ts`。首屏布局和指针交互在 `app/ImpactHero.tsx` 和 `app/ImpactHero.css`。模型由代码生成，不依赖外部建模服务。旧版文字片头未接入新版页面。

## 关于与交互

- `app/IdentityMap.tsx` 用 Canvas 绘制“我”。鼠标在笔画上移动时局部拨动粒子，点击后展开四组关键词。点击主题只做选择，确认链接后才进入对应的项目或兴趣。主题按钮支持左右方向键，Esc 收拢。开启减少动态效果后直接切换状态。
- `app/AwardNotes.tsx` 读取两个获奖项目已有的分析记录，展示建模方法与限制。弹窗内标注了整理来源。
- 精选和项目索引的文案位于 `app/exhibitCopy.tsx`，全站长文案与粒子区的响应式排版位于 `app/Revision.css`。

## 作品与示例

- 精选顺序为 Video Evidence Agent、FocusFlow 和 QAR。项目资料在 `app/projects.ts`，分类顺序在 `app/StudioSections.tsx`。
- [Video Evidence Agent](https://github.com/anyan001121-dot/video-evidence-agent) 为可本地运行的后端初版。首页和作品区的例子使用 [examples/course.json](https://github.com/anyan001121-dot/video-evidence-agent/blob/main/examples/course.json) 中的 6 段人工编写文本。副本在 `app/course.json`。
- `app/VideoDemo.tsx` 把 4 个问题关联到 6 段原文，选择时间戳可以查看 ASR 或 OCR 摘录。演示无需模型密钥，不接收上传，也不提供真实视频的准确率结论。
- 旅行照片和原项目插画来自本作品集。第三方依赖的许可证见各依赖包。
