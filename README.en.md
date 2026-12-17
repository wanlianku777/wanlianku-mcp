# Wanlianku MCP + Skill | Find business partners across China

**Give your AI agent a territory, a business goal and a budget. It can search nationwide listings, find local providers, reach out and track replies on Wanlianku.**

[Official website · www.wanlianku.com](https://www.wanlianku.com/) · [中文](README.md) · [Connection guide](https://www.wanlianku.com/mcp) · [Account settings](https://www.wanlianku.com/user/ai-access)

## Why Wanlianku exists

A shoe factory in Quanzhou wants to reach wholesalers in eastern China. A shop in Hangzhou needs someone nearby to measure and install a sign before opening day. Both need a partner, but distance means something different to each of them.

Wanlianku (万联库) brings together opportunities posted by businesses, entrepreneurs and service providers across China. Search **全国** for opportunities across regions, or use **同城** to find partners in a specific city. Each listing gives both sides a concrete starting point for a conversation.

The MCP connector gives an AI client access to Wanlianku tools. The Skill guides the agent through research, outreach, publishing and follow-up. You decide how much to delegate.

## Two ways to put your agent to work

**Find wholesale buyers across provinces**

> Find up to ten recent listings from buyers seeking sports shoes in Jiangsu, Zhejiang or Shanghai. Exclude retail-only stores. Group by city and include the source link, posting date and reason for each match. Flag missing details.

> Contact up to three buyers who explicitly mention bulk orders. Ask for sizes, quantities and delivery dates. Use free channels only, skip previous contacts and make no price commitments. Report which messages went through.

**Find a nearby team for a store opening**

> Our shop in Gongshu District, Hangzhou opens next Friday. Find local sign installers who can visit this week. Ask up to three teams about measurement appointments and whether installation is included. Do not place orders or make payments.

If no suitable team appears, ask the agent to publish a local request using your supplied details and photos. Check whether it is pending review or live. Later, ask for a table of replies, quotes, earliest appointments and open questions.

These are illustrative tasks. Results depend on live listings and replies. Scheduled monitoring requires a host that supports scheduling.

> Messages, listings and paid actions can take effect without a separate Wanlianku prompt. Specify limits before delegating. Account permissions, moderation and required personal verification still apply. Keep your credentials in a trusted client.

[Capability index (Chinese)](skills/wanlianku/references/features.md)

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
