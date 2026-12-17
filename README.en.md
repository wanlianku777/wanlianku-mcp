# Wanlianku MCP + Skill

Give your AI agent a business objective, a scope and a budget. It can find opportunities, contact potential partners, publish requests and follow up on replies through your Wanlianku account.

[中文](README.md) · [Connection guide](https://www.wanlianku.com/mcp) · [Account settings](https://www.wanlianku.com/user/ai-access)

> Actions can send real messages, publish content and use paid benefits without a second confirmation from Wanlianku. Use a trusted client. Account limits, moderation and required personal verification still apply.

## Connect

Sign in to [My API](https://www.wanlianku.com/user/ai-access). Choose one transport.

- **Remote** — Copy your remote MCP configuration into a client supporting Streamable HTTP and custom headers. Use `https://api-new.wanlianku.com/api/v1/mcp/remote` with `Authorization: Bearer <your-token>`.
- **Local** — Use Node.js 22+ and [wanlianku-mcp.mjs](wanlianku-mcp.mjs). Set the absolute script path and `WANLIANKU_API_TOKEN` in your private client configuration. See the [stdio example](examples/stdio.example.json). No npm packages required.

For clients supporting Skills, copy the entire [wanlianku folder](skills/wanlianku) into your client's skills directory and reload. Its instructions are in Chinese. MCP tools also work independently.

## Try it

> Call wlk_catalog for opportunities. Find businesses seeking distribution partners in Fujian. Include links and cities. Do not contact anyone or use paid benefits.

> Contact up to three of the listed businesses that explicitly need food packaging. Ask about quantities and timelines. Skip prior contacts and paid channels. Report which messages were sent.

Check the underlying business result before reporting success. If a request times out, check the existing action with `wlk_status` before retrying. Scheduled follow-up requires support from your host.

Keep tokens, private configurations and session caches out of screenshots, issues and commits. The local connector may store renewed credentials in `.wanlianku-sessions/` beside the script on Windows or `~/.local/share/wanlianku-mcp/` elsewhere. Revoke exposed credentials immediately.

Run `node --test tests/smoke.test.mjs` for offline checks without an account.
