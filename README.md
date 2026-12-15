# Mei 证件照工具

上传人像制作证件照，选择正装后通过 MEI 中转生成并下载换装图。

## 技术栈

Next.js 15、React 19、TypeScript、mei-ui-system。

## 本地启动

将 `mei-ui-system` 放在本项目的同级目录，运行 `npm install` 和 `npm run dev`。

## 环境变量

在项目根目录的 `.env.local` 中配置：

- `MEI_RELAY_API_KEY`：MEI 中转密钥，换装必填。
- `MEI_RELAY_MODEL`：支持图片编辑的模型 ID，默认 `gpt-image-2`。
- `CLIPIMG_API_KEY`：可选，用于原有证件照制作和下载，也可在页面设置中填写。

## 部署

部署目录需能访问同级 `mei-ui-system`。在 Node.js 环境设置上述变量后，运行 `npm run build` 和 `npm run start`。
