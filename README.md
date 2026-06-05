# Browser Extensions Monorepo

基于 **WXT + Vue 3** 的浏览器扩展 monorepo，包含两个独立扩展：

| 扩展 | 目录 | 功能 |
|------|------|------|
| **ClipDesk**（划词台） | `apps/clip-desk` | 划词便签、稍后读 |
| **EnvPad**（环境标） | `apps/env-pad` | 环境标识、站点缓存清理 |

## 开发

```bash
npm install

# ClipDesk 开发模式
npm run dev:clip

# EnvPad 开发模式
npm run dev:env
```

在 Chrome 打开 `chrome://extensions` → 开发者模式 → **加载已解压的扩展程序**：

- ClipDesk：`.output/chrome-mv3-dev`（在 `apps/clip-desk` 下）
- EnvPad：`.output/chrome-mv3-dev`（在 `apps/env-pad` 下）

两个扩展可同时安装，互不影响。

## 构建与离线安装

```bash
npm run build          # 构建两个扩展（产出文件夹，用于本地安装）
npm run build:clip     # 仅 ClipDesk
npm run build:env      # 仅 EnvPad
npm run zip            # 在 build 基础上打 zip（用于分发或上架商店）
```

### 不上架商店，怎么离线安装

Chrome / Edge **不能**把 zip 直接拖进 `chrome://extensions` 安装。本地安装请用**已解压的文件夹**：

1. 打开 `chrome://extensions`（Edge 为 `edge://extensions`）
2. 开启右上角 **开发者模式**
3. 点击 **加载已解压的扩展程序**
4. 选择构建产物目录（`manifest.json` 应在所选文件夹根目录）：

| 扩展 | 构建后目录 |
|------|------------|
| ClipDesk | `apps/clip-desk/.output/chrome-mv3` |
| EnvPad | `apps/env-pad/.output/chrome-mv3` |

两个扩展各加载一次，可同时安装。

若拿到的是 zip（例如 `apps/clip-desk/.output/clip-desk-0.1.0-chrome.zip`），需先解压到任意目录，再对解压后的文件夹执行步骤 3–4。zip 主要用于打包发给他人或上传 Chrome 网上应用店，不是给浏览器直接安装的格式。

> 未上架的扩展会显示「来自未经验证的发布者」，属正常现象；更新版本后需在扩展管理页点击 **重新加载**。

## 项目结构

```
apps/
  clip-desk/           # 划词便签 + 稍后读
    entrypoints/
      background.ts    # 右键菜单、便签/稍后读消息
      content.ts       # 划词工具条、网页便签本
      popup/           # 便签 + 稍后读面板
      options/         # 便签设置
  env-pad/             # 开发环境工具
    entrypoints/
      background.ts    # 清缓存消息
      content.ts       # 环境角标
      popup/           # 环境 + 工具面板
      options/         # 环境 URL 配置
```

## ClipDesk

- 划词后存入便签，网页右下角浮动记事本
- Popup 管理便签与稍后读列表
- 右键：存入划词便签 / 打开记事本 / 添加到稍后读
- 权限：`storage`、`activeTab`、`contextMenus`、`tabs`（无 `browsingData`）

## EnvPad

- 按 URL 识别 LOCAL / DEV / TEST / STAGING / PROD，页面右上角角标
- Popup 查看当前环境、一键清理站点缓存
- Options 页配置各环境 URL 匹配规则
- 权限：`storage`、`activeTab`、`browsingData`、`tabs`


