# 本fork完全由ai构建,与[https://github.com/NachoZz0/RevivedUnblockInstaller](https://github.com/NachoZz0/RevivedUnblockInstaller)配套使用

# RevivedUnblockInstaller

BetterNCM 插件：一键安装并管理网易云音乐 UnblockNeteaseMusic 解灰服务。

本 Fork 由 [NachoZz0](https://github.com/NachoZz0) 维护，基于 [ReviveUnblockNCMInstaller/RevivedUnblockInstaller](https://github.com/ReviveUnblockNCMInstaller/RevivedUnblockInstaller)，适配了带 `qijieya` 音源的本地 [UnblockNeteaseMusic](https://github.com/NachoZz0/UnblockNeteaseMusic) 构建。

![preview](https://user-images.githubusercontent.com/129636358/230762468-fa79e566-2f32-42be-9f95-f54a0e9beffd.png)

## 本 Fork 的改动

- 支持导入本地 Windows x64 UnblockNeteaseMusic 构建，并自动注册为 `qijieya` 版本
- 仅在选中本地 `qijieya` 构建时传递 `-o qijieya`，使用官方版本时自动忽略该音源，避免程序因未知音源代号退出
- 更新音源列表：新增 `qijieya`、`bodian`、`bilivideo`，移除已失效的 `ytdownload`
- 自动迁移旧配置，补充新音源和设置项，同时保留已有开关与顺序
- 启用 `ENABLE_FLAC` 配置项
- 插件版本更新为 `1.2.0`

## 环境要求

- Windows x64 上的网易云音乐客户端
- [BetterNCM](https://github.com/MicroCBer/BetterNCM) 插件管理器
- [RevivedSource](https://github.com/ReviveUnblockNCMInstaller/RevivedSource)，按 BetterNCM 插件生态要求安装
- 如果通过源码构建插件，需要 Node.js 与 npm

## 安装插件

1. 安装并启用 [BetterNCM](https://github.com/MicroCBer/BetterNCM)。
2. 安装 RevivedSource 并重载客户端。
3. 获取本仓库根目录的 [`RevivedUnblockNeteaseMusic.plugin`](./RevivedUnblockNeteaseMusic.plugin)。
4. 在 BetterNCM 中安装该 `.plugin` 文件并重载。

## 使用方法

### 方式一：下载官方 UnblockNeteaseMusic

1. 打开 RevivedUnblockInstaller 插件设置并启用插件。
2. 在“版本选择”中选择需要的官方版本（国内网络可选择 `-ghproxy` 版本）。
3. 点击“应用”，插件会自动下载并启动所选版本。

### 方式二：安装本地 qijieya 构建

适用于从 [`NachoZz0/UnblockNeteaseMusic`](https://github.com/NachoZz0/UnblockNeteaseMusic) 构建的 Windows x64 独立程序。

1. 打开插件设置并启用插件。
2. 在“版本选择”区域点击“导入本地 qijieya 构建”。
3. 选择本地构建产物，例如 `unblockneteasemusic-win-x64.exe`。
4. 导入完成后会出现 `qijieya` 版本，选中它并点击“应用”。

导入的文件保存在 BetterNCM 数据目录下的：

```text
RevivedUnblockInstaller/UnblockNeteaseMusic-qijieya.exe
```

该文件只保存在本机，插件不会将其上传到网络。

## 音源与配置

| 配置 | 说明 |
| --- | --- |
| 上游代理 | 可选，例如 `http://127.0.0.1:7890/` |
| 音源顺序 | 点击音源标签开关；使用左右按钮调整顺序 |
| `ENABLE_FLAC` | 优先向音源请求无损音质；是否有无损取决于音源 |
| `FOLLOW_SOURCE_ORDER` | 严格按配置顺序查询；关闭时默认并发查询候选音源 |
| `SEARCH_ALBUM` | 在其他音源搜索时携带专辑名称 |
| Cookies | 启用 QQ、JOOX 或咪咕音源时按提示填写对应 Cookie |

支持的音源代号：

`qijieya`、`qq`、`kugou`、`kuwo`、`bodian`、`migu`、`joox`、`youtube`、`youtubedl`、`ytdlp`、`bilibili`、`bilivideo`、`pyncmd`。

> `qijieya` 只在选择导入的本地 qijieya 构建时生效。官方 UnblockNeteaseMusic 不包含这个音源，插件会自动从 `-o` 参数中过滤它。

## 从源码构建

```powershell
npm install
npm run build
```

构建后会生成：

- `dist/`：未压缩的插件文件
- `RevivedUnblockNeteaseMusic.plugin`：可安装的 BetterNCM 插件包

## 文件位置与故障排查

- 插件安装的 UnblockNeteaseMusic 程序位于 BetterNCM 数据目录的 `RevivedUnblockInstaller/`。
- 导入本地构建时会先停止已有的 UnblockNeteaseMusic 进程。
- 如果选择官方版本后提示启动失败，请先确认网络可用，或尝试 `-ghproxy` 版本。
- 如果旧配置中存在 `ytdownload`，插件会自动移除它，无需手动清空配置。
- `qijieya` 使用第三方公共接口，服务可用性、返回音质和访问限制由接口提供方控制。

## 许可与致谢

- 本项目基于 [ReviveUnblockNCMInstaller/RevivedUnblockInstaller](https://github.com/ReviveUnblockNCMInstaller/RevivedUnblockInstaller)，遵循 GPL-3.0-or-later。
- 解灰核心项目：[UnblockNeteaseMusic/server](https://github.com/UnblockNeteaseMusic/server)。
- 本插件仅用于学习交流，不提供任何音乐资源；歌曲版权归原作者及权利方所有。
