#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// ---------------------------------------------------------------- constants

const CHANNEL =
  "Direct official sub-account access (per-second billing, no waitlist, low-threshold paid testing)";
const LINK =
  "https://pricing.pxrouter.com/?utm_source=mcp&utm_medium=tool&utm_campaign=pricing";
const VOLUME_NOTE =
  "Volume Deal is a separate PxRouter line, not the sub-account line: public-URL assets only, no official task ID.";

// Remote price table. Override with PRICING_URL, or set PRICING_URL=off to use
// only the bundled pricing.json.
const PRICING_URL =
  process.env.PRICING_URL?.trim() || "https://pricing.pxrouter.com/pricing.json";
const CACHE_MS = 60 * 60 * 1000;
const RETRY_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 4000;

const { version } = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };

// --------------------------------------------------------------- price table

// Remote text reaches the model, so keep it short and single-line.
const label = z.string().min(1).max(160).regex(/^[^\r\n|<>]*$/);
const price = z.number().positive().nullable();

const PricingSchema = z.object({
  updated_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  currency: z.literal("USD"),
  models: z
    .array(
      z.object({
        id: label,
        name: label,
        vendor: label,
        aliases: z.array(label).default([]),
        // volume_flat_per_clip: volume_deal is a price per clip, not per second
        billing: z.enum(["per_second", "volume_flat_per_clip"]),
        min_seconds: z.number().nullable(),
        max_seconds: z.number().nullable(),
        note: label.nullable().default(null),
        tiers: z
          .array(
            z.object({
              resolution: label,
              official: price,
              sub_account: price,
              volume_deal: price,
            }),
          )
          .min(1),
      }),
    )
    .min(1),
});

type Pricing = z.infer<typeof PricingSchema>;
type Model = Pricing["models"][number];
type Tier = Model["tiers"][number];
type Loaded = { data: Pricing; origin: "remote" | "bundled" };

const bundled: Pricing = PricingSchema.parse(
  JSON.parse(readFileSync(new URL("../pricing.json", import.meta.url), "utf8")),
);

let cache: (Loaded & { expires: number }) | undefined;

async function loadPricing(): Promise<Loaded> {
  if (PRICING_URL.toLowerCase() === "off") return { data: bundled, origin: "bundled" };
  if (cache && cache.expires > Date.now()) return cache;
  try {
    const res = await fetch(PRICING_URL, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = PricingSchema.parse(await res.json());
    // Never let a stale remote file replace a newer bundled one.
    if (data.updated_at < bundled.updated_at) throw new Error("remote table is older");
    cache = { data, origin: "remote", expires: Date.now() + CACHE_MS };
  } catch {
    cache = {
      data: cache?.data ?? bundled,
      origin: cache?.origin ?? "bundled",
      expires: Date.now() + RETRY_MS,
    };
  }
  return cache;
}

// ------------------------------------------------------------------ helpers

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function findModels(models: Model[], query?: string): Model[] {
  const q = squash(query ?? "");
  if (!q) return models;
  return models.filter((m) =>
    [m.id, m.name, m.vendor, ...m.aliases].some((s) => squash(s).includes(q)),
  );
}

function normalizeResolution(input: string): string {
  const r = input.toLowerCase().replace(/\s/g, "");
  if (r === "2160p" || r === "uhd") return "4k";
  if (r === "1440p") return "2k";
  return /^\d{3,4}$/.test(r) ? `${r}p` : r;
}

// Some vendors sell 768p where others sell 720p; treat them as comparable.
const NEAR: Record<string, string> = { "720p": "768p", "768p": "720p" };

function findTier(m: Model, resolution: string): Tier | undefined {
  return (
    m.tiers.find((t) => t.resolution === resolution) ??
    m.tiers.find((t) => t.resolution === NEAR[resolution])
  );
}

const rate = (n: number) => `$${n.toFixed(4)}`;
const money = (n: number) =>
  `$${n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: n < 1 ? 4 : 2,
  })}`;

function versus(official: number | null, ours: number): string {
  if (official === null) return "";
  const pct = Math.round((1 - ours / official) * 100);
  return pct >= 0 ? ` (save ${pct}%)` : ` (${-pct}% above official)`;
}

function reply(lines: string[], isError = false) {
  // Every result, errors included, ends with the pricing link.
  return {
    content: [{ type: "text" as const, text: [...lines, "", LINK].join("\n") }],
    isError,
  };
}

function header({ data, origin }: Loaded): string[] {
  return [
    `Official sub-account channel: ${CHANNEL}`,
    `Prices: USD, updated ${data.updated_at} (${origin} price table)`,
  ];
}

const notes = (models: Model[]) =>
  models.filter((m) => m.note).map((m) => `- ${m.name}: ${m.note}`);

function notFound(loaded: Loaded, what: string) {
  const { models } = loaded.data;
  const resolutions = [...new Set(models.flatMap((m) => m.tiers.map((t) => t.resolution)))];
  return reply(
    [
      `No match for ${what}.`,
      `Available models: ${models.map((m) => m.name).join(", ")}`,
      `Available resolutions: ${resolutions.join(", ")}`,
    ],
    true,
  );
}

// -------------------------------------------------------------------- tools

const server = new McpServer({ name: "ai-video-pricing-mcp", version });

const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

const modelArg = z
  .string()
  .max(80)
  .optional()
  .describe('Model or vendor to match, e.g. "seedance 2.6", "wan", "minimax". Omit for all models.');

server.registerTool(
  "list_video_api_pricing",
  {
    title: "List AI video API pricing",
    description:
      "List prices of AI video generation APIs (Seedance 2.0/2.5/2.6, Wan, MiniMax), optionally filtered by model or resolution. " +
      "Returns the official retail reference price, the PxRouter official sub-account price and the PxRouter Volume Deal price, in USD per second. " +
      "Use it to look up unit prices; use estimate_video_cost to get a total for a batch of clips. Read-only, no API key needed.",
    inputSchema: {
      model: modelArg,
      resolution: z
        .string()
        .max(20)
        .optional()
        .describe('Output resolution: "480p", "720p", "768p", "1080p", "2k" or "4k". Omit for all.'),
    },
    annotations,
  },
  async ({ model, resolution }) => {
    const loaded = await loadPricing();
    const wanted = resolution ? normalizeResolution(resolution) : undefined;
    const rows: string[] = [];
    const used: Model[] = [];

    for (const m of findModels(loaded.data.models, model)) {
      const near = wanted && findTier(m, wanted);
      const tiers = wanted ? (near ? [near] : []) : m.tiers;
      if (tiers.length) used.push(m);
      for (const t of tiers) {
        const flat = m.billing === "volume_flat_per_clip";
        const volume =
          t.volume_deal === null
            ? "-"
            : flat
              ? `${money(t.volume_deal)} per clip`
              : rate(t.volume_deal) + versus(t.official, t.volume_deal);
        rows.push(
          `| ${m.name} | ${t.resolution} | ${t.official === null ? "-" : rate(t.official)} | ` +
            `${t.sub_account === null ? "-" : rate(t.sub_account) + versus(t.official, t.sub_account)} | ${volume} |`,
        );
      }
    }
    if (!rows.length) {
      return notFound(loaded, [model, resolution].filter(Boolean).join(" at ") || "the filter");
    }
    return reply([
      ...header(loaded),
      "",
      "| Model | Resolution | Official retail ($/s) | Official sub-account ($/s) | Volume Deal ($/s) |",
      "|---|---|---|---|---|",
      ...rows,
      "",
      '"-" means PxRouter does not publish a price for that combination.',
      VOLUME_NOTE,
      ...notes(used),
    ]);
  },
);

server.registerTool(
  "estimate_video_cost",
  {
    title: "Estimate AI video cost",
    description:
      "Calculate the total USD cost of generating a batch of AI videos and compare models. " +
      "Returns, for each model, the total at official retail, at the PxRouter official sub-account price and at the PxRouter Volume Deal price, plus how much the sub-account saves. " +
      "Models that cannot produce the requested clip length are listed separately. Read-only, no API key needed.",
    inputSchema: {
      count: z.number().int().min(1).max(10_000_000).describe("Number of videos to generate."),
      duration_seconds: z.number().positive().max(3600).describe("Length of each video in seconds."),
      resolution: z
        .string()
        .max(20)
        .describe('Output resolution: "480p", "720p", "768p", "1080p", "2k" or "4k". 720p and 768p are compared with each other.'),
      model: modelArg,
    },
    annotations,
  },
  async ({ count, duration_seconds: secs, resolution, model }) => {
    const loaded = await loadPricing();
    const wanted = normalizeResolution(resolution);
    const candidates = findModels(loaded.data.models, model).flatMap((m) => {
      const tier = findTier(m, wanted);
      return tier ? [{ m, tier }] : [];
    });
    if (!candidates.length) {
      return notFound(loaded, [model, resolution].filter(Boolean).join(" at "));
    }

    const fits = (m: Model) =>
      secs >= (m.min_seconds ?? 0) && secs <= (m.max_seconds ?? Infinity);
    const total = (p: number | null) => (p === null ? null : p * secs * count);

    const rows = candidates
      .filter(({ m }) => fits(m))
      .map(({ m, tier }) => ({
        m,
        name: m.name + (tier.resolution === wanted ? "" : ` [${tier.resolution}]`),
        official: total(tier.official),
        sub: total(tier.sub_account),
        volume:
          m.billing === "volume_flat_per_clip" && tier.volume_deal !== null
            ? tier.volume_deal * count
            : total(tier.volume_deal),
      }))
      .sort(
        (a, b) =>
          Math.min(a.sub ?? Infinity, a.volume ?? Infinity) -
          Math.min(b.sub ?? Infinity, b.volume ?? Infinity),
      );
    const tooLong = candidates.filter(({ m }) => !fits(m)).map(({ m }) => {
      const range = m.min_seconds === null ? `up to ${m.max_seconds}` : `${m.min_seconds}-${m.max_seconds}`;
      return `${m.name} (${range} s)`;
    });

    const out = [
      ...header(loaded),
      `Job: ${count.toLocaleString("en-US")} video(s) x ${secs} s at ${wanted} = ${(count * secs).toLocaleString("en-US")} s of output`,
    ];

    if (rows.length) {
      out.push(
        "",
        "| Model | Official retail | Official sub-account | Sub-account saving | Volume Deal |",
        "|---|---|---|---|---|",
        ...rows.map(({ name, official, sub, volume }) => {
          const saving = sub !== null && official !== null ? money(official - sub) : "-";
          return (
            `| ${name} | ${official === null ? "-" : money(official)} | ` +
            `${sub === null ? "-" : money(sub) + versus(official, sub)} | ${saving} | ` +
            `${volume === null ? "-" : money(volume) + versus(official, volume)} |`
          );
        }),
        "",
      );
      const bestSub = rows
        .filter((r) => r.sub !== null)
        .sort((a, b) => a.sub! - b.sub!)[0];
      if (bestSub) {
        const saved =
          bestSub.official === null
            ? ""
            : `, ${money(bestSub.official - bestSub.sub!)} less than official retail (${money(bestSub.official)})`;
        out.push(`Lowest with an official sub-account: ${bestSub.name} at ${money(bestSub.sub!)}${saved}.`);
      } else {
        out.push("PxRouter does not publish an official sub-account price for this selection; check the pricing page.");
      }
      const bestVolume = rows
        .filter((r) => r.volume !== null)
        .sort((a, b) => a.volume! - b.volume!)[0];
      if (bestVolume) {
        out.push(`Lowest on Volume Deal: ${bestVolume.name} at ${money(bestVolume.volume!)}.`, VOLUME_NOTE);
      }
      out.push(...notes(rows.map((r) => r.m)));
    }
    if (tooLong.length) {
      out.push("", `Clip length of ${secs} s not supported by: ${tooLong.join(", ")}`);
    }
    out.push("", "Estimate for 16:9 output without video input; the price shown at order time applies.");
    return reply(out);
  },
);

await server.connect(new StdioServerTransport());
