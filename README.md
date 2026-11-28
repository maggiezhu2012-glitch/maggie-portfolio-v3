# Maggie · 个人网站第三版

祝海蓉的视觉设计、品牌设计与 AI 创意作品集。此仓库仅管理第三版，独立于第一版、第二版。

网站：https://maggie-portfolio-v3.pages.dev/

## 本地运行

使用 Node.js 22 和 pnpm 10：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## 发布

推送 main 后，Cloudflare Pages 自动从本仓库构建并发布第三版。

Cloudflare 项目：`maggie-portfolio-v3`；生产分支：`main`；构建命令：`pnpm run build`；输出目录：`dist`。

GitHub Pages 工作流仅保留手动触发，作为原有备用地址。

```sh
node --test tests/*.test.mjs
pnpm build --base=/maggie-portfolio-v3/
```

简历下载文件：`public/portfolio/zhu-hairong-resume.pdf`。
鹿角女孩案例：`public/portfolio/deer/case-2026-*.png`，按 Figma 当前版分段导出并连续展示。
