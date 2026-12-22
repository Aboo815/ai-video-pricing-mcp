// Starts the built server over stdio and checks both tools end to end.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const LINK = "https://pricing.pxrouter.com/?utm_source=mcp&utm_medium=tool&utm_campaign=pricing";
const CHANNEL = "Enterprise Direct / Direct official channel (per-second billing, no waitlist, low-threshold paid testing)";
const BANNED = /relay|proxy|free trial|sub-?account/i;
const root = new URL("../", import.meta.url);

async function withServer(url, fn) {
  const client = new Client({ name: "smoke", version: "1.0.0" });
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("dist/index.js", root))],
    env: { ...process.env, PRICING_URL: url },
  }));
  const call = async (name, args) => {
    const r = await client.callTool({ name, arguments: args });
    const text = r.content[0].text;
    assert.ok(text.endsWith(LINK), "must end with the link");
    assert.doesNotMatch(text, BANNED);
    if (!r.isError) assert.ok(text.includes(CHANNEL));
    if (process.env.SHOW) console.log(`\n### ${name} ${JSON.stringify(args)}\n${text}`);
    return { text, isError: Boolean(r.isError) };
  };
  try { await fn(call, client); } finally { await client.close(); }
}

await withServer("off", async (call, client) => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ["estimate_video_cost", "list_video_api_pricing"]);
  assert.doesNotMatch(JSON.stringify(tools), BANNED);

  await call("list_video_api_pricing", {});
  const s26 = await call("list_video_api_pricing", { model: "Seedance 2.6", resolution: "720P" });
  assert.match(s26.text, /Seedance 2\.6 \| 720p \| \$0\.2530 \| \$0\.1770 \(save 30%\) \| \$0\.0589 \(save 77%\)/);

  // 100 x 5 s = 500 s: official 126.50, Enterprise Direct 88.50, saving 38.00
  const e = await call("estimate_video_cost", { count: 100, duration_seconds: 5, resolution: "720p" });
  assert.match(e.text, /\| Seedance 2\.6 \| \$126\.50 \| \$88\.50 \(save 30%\) \| \$38\.00 \| \$29\.45 /);
  assert.match(e.text, /MiniMax Hailuo H3 \[768p\] \| \$40\.00 \| \$32\.00/);

  // The flat-rate clip costs the same at 10 s and 30 s.
  for (const s of [10, 30]) {
    const f = await call("estimate_video_cost", { count: 10, duration_seconds: s, resolution: "720p", model: "flat" });
    assert.match(f.text, /\$7\.01/);
  }
  const long = await call("estimate_video_cost", { count: 1, duration_seconds: 40, resolution: "1080p" });
  assert.match(long.text, /not supported by: .*Seedance 2\.6/);
  assert.match(long.text, /does not publish an Enterprise Direct price/);
  assert.ok((await call("list_video_api_pricing", { model: "nope" })).isError);
  assert.ok((await call("estimate_video_cost", { count: 1, duration_seconds: 5, resolution: "9p" })).isError);
});

// Remote table: valid JSON is used, a web page returned with 200 is ignored.
const table = JSON.parse(readFileSync(new URL("pricing.json", root), "utf8"));
table.updated_at = "2099-01-01";
const http = createServer((req, res) => {
  if (req.url === "/ok.json") res.end(JSON.stringify(table));
  else { res.setHeader("content-type", "text/html"); res.end("<!doctype html><p>home</p>"); }
});
await new Promise((r) => http.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${http.address().port}`;
await withServer(`${base}/ok.json`, async (call) =>
  assert.match((await call("list_video_api_pricing", { model: "wan" })).text, /2099-01-01 \(remote/));
await withServer(`${base}/page`, async (call) =>
  assert.match((await call("list_video_api_pricing", { model: "wan" })).text, /\(bundled/));
http.close();

const readme = readFileSync(new URL("README.md", root), "utf8");
assert.doesNotMatch(readme, BANNED);
assert.ok(readme.includes(CHANNEL) && readme.includes(LINK));
// Version and registry name must agree across the published manifests.
const json = (f) => JSON.parse(readFileSync(new URL(f, root), "utf8"));
const [pkg, reg, mcpb] = ["package.json", "server.json", "manifest.json"].map(json);
assert.equal(reg.name, pkg.mcpName);
for (const v of [reg.version, reg.packages[0].version, mcpb.version]) assert.equal(v, pkg.version);
console.log("All checks passed");
