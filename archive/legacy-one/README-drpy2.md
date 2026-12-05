# ONE一个（BieCuiLe / drpy2）

这是从原 WeBox `one一个.webox.js` 迁移出的 drpy2 规则测试版，不是 CatVod Spider。

## 导入

在支持 drpy2 规则配置的导入入口中，导入 `ONE-drpy2-config.json`：

`https://raw.githubusercontent.com/Zhao-allen/ONE-BieCuiLe/main/ONE-drpy2-config.json`

如果客户端支持单站点 URL，也可按配置文件中的 `api`（drpy2 运行时）和 `ext`（本仓库规则文件）分别填写。

## 当前实现

- 分类：最新、热门、日本、国产、欧美、ONE 直播
- 搜索、详情、选集与播放线路
- 保留原源的 bootstrap、签名、AES-CBC、MD5 和会话逻辑
- 使用 drpy2 的 `request/post`、`getItem/setItem` 与 CryptoJS
- 不依赖 `catvod` 模块

## 测试状态与限制

已完成静态适配检查：不再导入 CatVod，不使用 WebCrypto `crypto.subtle`，规则入口采用 drpy2 的 `js:` 规则钩子，AES/MD5 改为 CryptoJS 同步实现。

**尚未在 BieCuiLe 客户端内完成真实运行验证。** 特别需要验证该客户端是否接受 drpy2 的 `api + ext` 配置、是否开放 drpy2 的本地存储与网络请求能力，以及 ONE 服务端当前是否仍可正常 bootstrap。若导入成功但分类失败，请提供应用显示的完整错误文本。
