# Nano Banana：Activepieces 插件

通过 Ace Data Cloud 创建或编辑 Nano Banana 图片，并按**同一任务 ID**查询。这是 Ace 提供的独立集成，不冒充 Nano Banana 官方产品。[English](README.md)

**发布状态：**[`@acedatacloud/piece-nano-banana@0.1.6`](https://www.npmjs.com/package/@acedatacloud/piece-nano-banana/v/0.1.6) 已发布，正式包和隔离 CE 安装已验证（[回执](https://github.com/AceDataCloud/NanoBananaActivepieces/actions/runs/46997207279)）。当前源码目标为 0.1.7，可能尚未发布；官方共享目录仍待接受。

## 1. 官方安装入口与实例安装

参照 [Activepieces 官方社区发布文档](https://www.activepieces.com/docs/build-pieces/sharing-pieces/community)。CE 0.92.2+ 管理员进入 **Platform Admin → Catalogue → Pieces → Install Piece → NPM Registry**，输入包名与 [npm 上已发布的版本](https://www.npmjs.com/package/@acedatacloud/piece-nano-banana)。安装后搜索 **Nano Banana**，核对名称、图标及创建、编辑、单查、批查四个动作。

`main` 中的示例对应 0.1.7。该版本发布前，请配合已发布的 0.1.6 使用 [0.1.6 示例](https://github.com/AceDataCloud/NanoBananaActivepieces/tree/v0.1.6/examples)。

![官方文档中的安装弹窗，仅作界面参考](docs/screenshots/install-piece.png)

该图来自 Activepieces 官方文档，2026-10-18 取回，不是本候选已安装截图。官方当前暂停外部主动主仓 PR，允许外部 npm 包；官方共享目录收录尚未完成。

## 2. 注册、登录并获取 API Key

1. 进入 [Ace Applications](https://platform.acedata.cloud/console/applications?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen) 注册或登录。页面会自动准备好**通用应用**卡片。若卡片尚无 Key，请先选择**创建 API Key**。
2. 使用**通用应用**卡片，并确认账号具备 **Nano Banana** 权限。通用 Key 可访问账号有权使用的服务，专用 Key 只限对应服务。创建前查看[当前价格](https://platform.acedata.cloud/models?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen)。通用应用余额不足时，点击该卡片上的**充值**。
3. 点击 **API KEY** 旁标为 **1** 的复制按钮，或 **2** 的 **Manage Keys** 管理独立密钥。

![复制 Key 或管理密钥：已脱敏真实控制台图](docs/screenshots/get-api-key-en.png)

4. 如需独立密钥，选择 **Manage Keys → Create**，命名 `Activepieces Nano Banana`，按需设置有效期与用量限制；启用 Allowed APIs 时同时包含 `/nano-banana/images` 与 `/nano-banana/tasks`，创建后复制。

![创建独立 Key：已脱敏真实控制台图](docs/screenshots/create-api-key-en.png)

截图沿用固定版本 Ace 控制台原图，[来源与边界](docs/screenshots/source.json)保留，不含可用凭据，也不证明本服务新调用。Activepieces 的 **Connection → Ace Data Cloud API key** 只粘贴 Key 本身，不加 `Bearer `；`platform-...` 管理 Token 不能用于生成。不要把 Key 写进流程导出。

## 3. 首用与异步结果

1. 导入[无密钥流程](https://raw.githubusercontent.com/AceDataCloud/NanoBananaActivepieces/main/examples/quickstart.json)：手动触发→创建→查询；实例另需官方 manual-trigger 0.0.8。
2. 两个动作分别选择自己的连接，模型 `nano-banana-2-lite`，样例参数 1 张、1K、1:1；先查实时价格，样例不保证价格。
3. 创建只执行一次，保存 task_id；查询已映射同一 ID。pending 时只重复查询，不把创建放进轮询。
4. 仅终态 succeeded/success=true 使用 media_urls；到[请求记录](https://platform.acedata.cloud/console/usages?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen)核对一次创建与 Credits 扣费。查询不会再次创建内容。

## 4. 参考图编辑

选择 **Edit Nano Banana image**，填写编辑描述和一张或多张 HTTP(S) 图片地址，或 `data:image/...;base64,...` 数据；每行一项或填写 JSON 数组，每张不超过 10 MB。仅使用有权编辑的素材。[无密钥编辑示例](https://raw.githubusercontent.com/AceDataCloud/NanoBananaActivepieces/main/examples/edit-quickstart.json)中的地址是占位符，运行前换成自己的参考图并选择连接。

0.1.7 限制完整编码后的 JSON 请求不超过 45 MiB，包含 Base64 编码增加的体积和文本字段；超限时请缩小输入或使用可访问的图片 URL。

**Aspect ratio** 留空时采用最接近首张参考图的受支持比例，也可选 `auto` 或具体比例。九个公开模型均可选，`:official` 版本价格可能不同；Nano Banana 与 Nano Banana 2 Lite（含 official）仅支持 1K，其余 Nano Banana 2、2.1、Pro 支持 1K/2K/4K。生成数量为 1–4，价格可能随模型和分辨率变化。

编辑只提交一次，保存返回的 `task_id`，用 **Get Nano Banana task** 查询至完成。超时、5xx 或未返回任务 ID 时先查请求历史。任务不存在、返回 ID 不符或已完成却没有图片时会报错；未完成的预览链接不会出现在 `data`、`result` 或 `media_urls`。HTTP 提交与示例动作均不自动重试。

## 5. 批量查询

**Get Nano Banana tasks** 支持一次查询 1–50 个不同的原任务 ID，按逗号、换行或 JSON 数组输入。返回顺序与输入一致；没查到的 ID 标记 `not_found`。0.1.7 中，已完成但没有图片的任务单独标记失败及 `error.code: missing_image`，其他任务结果不丢失；已知公开错误码也按任务返回。未完成的任务保持 pending，仅完成的任务显示最终链接。[批量查询示例](https://raw.githubusercontent.com/AceDataCloud/NanoBananaActivepieces/main/examples/batch-quickstart.json)不含连接，使用前替换占位 ID。

参考地址和内联图片数据属于动作输入，可能保留在 Activepieces 流程或运行记录中，请注意保护。源码测试未发付费请求。401/403 核 Key/权限，400 核模型参数，429 降并发；提交超时/5xx 先查记录，避免重复计费。

仅向 api.acedata.cloud 发送输入和 Key，验证证书、清理内部路由输出；暂不支持 HTTPS 代理配置。价格与账单使用 Credits，不能直接当 USD。开发运行 npm ci --legacy-peer-deps --ignore-scripts、npm test、npm pack --dry-run。更多动作与排障见英文指南。
