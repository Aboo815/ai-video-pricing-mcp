# ai-video-pricing-mcp

An open-source [Model Context Protocol](https://modelcontextprotocol.io) server that answers "what will this video job cost?" while you code. It looks up and compares per-second prices of AI video generation APIs, including Seedance 2.0 / 2.5 / 2.6, Wan and MiniMax Hailuo, in Cursor, Claude Desktop or any other MCP client.

- No API key and no account needed to use the server
- Runs locally with one `npx` command
- Read-only: it never calls a video API or spends money

**Pricing channel:** Enterprise Direct / Direct official channel (per-second billing, no waitlist, low-threshold paid testing)

**Current prices:** https://pricing.pxrouter.com/?utm_source=mcp&utm_medium=tool&utm_campaign=pricing

**Price record (December 2026):** [Seedance API per-second prices on December 30, 2026](https://pricing.pxrouter.com/guides/seedance-api-price-2026-12/), with [CSV data](site/seedance-api-price-2026-12.csv).

## Glama listing

[![ai-video-pricing-mcp on Glama](https://glama.ai/mcp/servers/Aboo815/ai-video-pricing-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Aboo815/ai-video-pricing-mcp)

Browse the tools and check the quality score on [Glama](https://glama.ai/mcp/servers/Aboo815/ai-video-pricing-mcp).

## Install

Requires [Node.js](https://nodejs.org) 18 or later.

### Cursor

Add this to `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "ai-video-pricing": {
      "command": "npx",
      "args": ["-y", "ai-video-pricing-mcp"]
    }
  }
}
```

### Claude Desktop

Open **Settings → Developer → Edit Config**, add this to `claude_desktop_config.json`, then restart Claude Desktop:

```json
{
  "mcpServers": {
    "ai-video-pricing": {
      "command": "npx",
      "args": ["-y", "ai-video-pricing-mcp"]
    }
  }
}
```

On Windows, if the server does not start, use `"command": "cmd"` with `"args": ["/c", "npx", "-y", "ai-video-pricing-mcp"]`.

## Try it

- "List Seedance 2.6 API prices at 720p."
- "How much would 500 five-second videos cost at 720p? Compare models."
- "Which video model is cheapest for 30-second clips at 1080p?"

## Tools

### `list_video_api_pricing`

Lists unit prices, with optional filters.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `model` | string | no | Model or vendor, e.g. `seedance 2.6`, `wan`, `minimax` |
| `resolution` | string | no | `480p`, `720p`, `768p`, `1080p`, `2k` or `4k` |

### `estimate_video_cost`

Calculates the total for a batch, compares models and shows what Enterprise Direct saves against official retail.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `count` | integer | yes | Number of videos |
| `duration_seconds` | number | yes | Length of each video in seconds |
| `resolution` | string | yes | Same values as above |
| `model` | string | no | Limit the comparison to one model or vendor |

Example result for `count: 100, duration_seconds: 5, resolution: "720p", model: "wan"`:

```text
Channel: Enterprise Direct / Direct official channel (per-second billing, no waitlist, low-threshold paid testing)
Prices: USD, updated 2026-12-21 (bundled price table)
Job: 100 video(s) x 5 s at 720p = 500 s of output

| Model | Official retail | Enterprise Direct | Enterprise Direct saving | Volume Deal |
|---|---|---|---|---|
| Wan 3.0 | $42.50 | $30.00 (save 29%) | $12.50 | $11.35 (save 73%) |
| HappyWan (Wan 4.0) | $50.00 | $42.50 (save 15%) | $7.50 | $14.00 (save 72%) |

Lowest on Enterprise Direct: Wan 3.0 at $30.00, $12.50 less than official retail ($42.50).
Lowest on Volume Deal: Wan 3.0 at $11.35.
Volume Deal is a separate PxRouter line, not Enterprise Direct: public-URL assets only, no official task ID.
- Wan 3.0: Official figure is an approximate list price.

Estimate for 16:9 output without video input; the price shown at order time applies.

https://pricing.pxrouter.com/?utm_source=mcp&utm_medium=tool&utm_campaign=pricing
```

## What the price columns mean

| Column | Meaning |
|---|---|
| Official retail | The vendor's list price converted to USD per second (16:9, no video input). For reference. |
| Enterprise Direct | Enterprise Direct / Direct official channel (per-second billing, no waitlist, low-threshold paid testing). |
| Volume Deal | A separate, lower-priced PxRouter line. It is not Enterprise Direct: it accepts public-URL assets only and returns no official task ID. |

A `-` means PxRouter does not publish a price for that combination. The price shown at order time always applies.

## Configuration

| Variable | Default | Description |
|---|---|---|
| `PRICING_URL` | `https://pricing.pxrouter.com/pricing.json` | Remote price table, cached for one hour. Set to `off` to use only the bundled table. |

If the remote table is unavailable, invalid or older than the bundled [`pricing.json`](pricing.json), the bundled table is used. Each result states the price date and which table it came from.

## Development

```bash
git clone https://github.com/Aboo815/ai-video-pricing-mcp.git
cd ai-video-pricing-mcp
npm install
npm test
```

To update prices, edit `pricing.json` (USD per second, `null` when no price is published) and change `updated_at`. `npm run bundle` builds `server.mcpb` for one-click installs in Claude Desktop.

## Affiliation

This project is maintained for [PxRouter](https://pricing.pxrouter.com/?utm_source=mcp&utm_medium=tool&utm_campaign=pricing), which sells the Enterprise Direct and Volume Deal access it lists. Model names belong to their respective owners.

## License

[MIT](LICENSE)
