# 万联库 MCP + Skill

**让 AI 成为你的商务代理人。** 你决定目标、范围和预算，AI 在授权范围内寻找商机、联系合作方、发布需求并跟进回复。

[English](README.en.md) · [万联库接入指南](https://www.wanlianku.com/mcp) · [获取个人配置](https://www.wanlianku.com/user/ai-access) · [功能索引](skills/wanlianku/references/features.md)

> 这套工具操作真实账号。发送私信、发布商机或使用付费权益等操作可直接执行，万联库不会逐次弹窗确认。请只在可信客户端使用个人配置。本人验证、平台审核、会员权益和额度仍按业务规则执行。

## 从一个任务开始

先试一次查询，确认连接正常。

> 帮我找福建地区的渠道合作商机，列出需求、所在城市和详情链接。只查询，不联系，不消耗付费权益。

再把范围清楚的任务交给 AI。

> 在上面的结果中，选择最多 3 家明确需要餐饮包装的企业，各发一条私信询问规格和采购周期。只使用免费联系渠道，已联系过的跳过。完成后列出发送结果和待跟进事项。

重新打开对话时，可以要求 AI 查看新回复并整理下一步。持续运行或定时跟进取决于客户端能力。

## 接入方式

登录[我的 API](https://www.wanlianku.com/user/ai-access)，选择以下一种方式。

| 方式 | 操作 |
| --- | --- |
| 远程连接 | 在支持 Streamable HTTP 和自定义请求头的客户端中粘贴「远程 MCP 配置」。无需本地 Node.js。 |
| 本地连接 | 准备 Node.js 22 或更高版本，将 [wanlianku-mcp.mjs](wanlianku-mcp.mjs) 保存到固定位置。复制 MCP 配置，将脚本路径改为绝对路径。参见 [stdio 示例](examples/stdio.example.json)。无需安装 npm 依赖。 |

远程地址为 `https://api-new.wanlianku.com/api/v1/mcp/remote`，使用 `Authorization: Bearer <个人凭证>`。本地使用 `WANLIANKU_API_TOKEN`。凭证只填在客户端的私有配置中。

**安装 Skill**　把 [skills/wanlianku](skills/wanlianku) 整个目录放入客户端的 Skill 目录，保留 `references`，重新加载。只支持 MCP 的客户端也可直接调用工具。

**检查连接**　让 AI 调用 `wlk_catalog` 查询 `opportunities` 模块。能列出账号可用的商机操作后再尝试上面的任务。若返回 401，请重新获取配置。403 请检查账号权限，429 请稍后再试。

## 工具与执行结果

| 工具 | 用途 |
| --- | --- |
| `wlk_catalog`、`wlk_describe` | 发现可用操作，了解参数和业务条件 |
| `wlk_read` | 查询账号可访问的数据 |
| `wlk_prepare`、`wlk_execute` | 准备并执行同一项授权操作 |
| `wlk_status` | 核实执行状态及业务结果 |
| `wlk_continue` | 打开需要本人继续处理的页面 |

遇到超时先查原操作，不重复发送或下单。调用完成后还要查看业务结果，区分待审核、待支付和实际成功。

## 凭证与隐私

不要在聊天、截图、公开仓库或 Issue 中粘贴个人配置。支持续期的本地凭证可能被缓存，Windows 默认在脚本旁的 `.wanlianku-sessions/`，其他系统默认在 `~/.local/share/wanlianku-mcp/`。不要共享这些目录。若凭证泄露，请立即撤销相关凭证并检查账号记录。

本仓库包含连接器和 Skill。使用万联库在线服务需要自己的账号。运行 `node --test tests/smoke.test.mjs` 可离线验证工具接口，不会访问业务数据。
