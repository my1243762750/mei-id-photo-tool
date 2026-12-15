<p align="center">
  <img src="./public/assets/mei-lockup.svg" width="200" alt="Mei Logo">
</p>

# Mei 证件照工具

[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![MIT License](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

上传人像，通过 MEI 中转制作证件照、换底或换装，直接下载 295×413 像素、300 DPI 的 JPG 或 PNG。

**[在线版](https://mei-id-photo-tool.vercel.app/)**

## 预览与演示

### 实测换装成品

<p align="center">
  <img src="./screenshots/mei-relay-result.jpg" width="420" alt="MEI 中转换装实测成品">
</p>

### 制作流程

| 上传照片与选择背景 | 选择正装 |
| :---: | :---: |
| <img src="./screenshots/demo-1.jpg" width="380" alt="上传人像与选择背景"> | <img src="./screenshots/demo-2.jpg" width="380" alt="选择正装素材"> |

流程截图来自早期界面。当前版本上传后即可一键换装。

## 技术栈

Next.js 15、React 19、TypeScript、mei-ui-system。

## 本地启动

将 `mei-ui-system` 放在本项目的同级目录，运行 `npm install` 和 `npm run dev`。

## 环境变量

在项目根目录的 `.env.local` 中配置：

- `MEI_RELAY_API_KEY`：可选的服务端默认密钥。使用页面填写的 MEI 中转密钥时无需配置此变量。
- `MEI_RELAY_MODEL`：支持图片编辑的模型 ID，默认 `gpt-image-2`。

## 部署

部署目录需能访问同级 `mei-ui-system`。在 Node.js 环境设置上述变量后，运行 `npm run build` 和 `npm run start`。
