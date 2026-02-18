import fs from "node:fs";
import path from "node:path";

import dotenv from "dotenv";
import { chewPricing, getDemoKey } from "./chewer.js";

dotenv.config();

const baseUrl = String(process.env.CHEWER_BASE_URL || "http://localhost:3000").trim();
let apiKey = String(process.env.CHEWER_API_KEY || "").trim();

function readUrls() {
  const raw = fs.readFileSync("urls.txt", "utf8");
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
}

async function main() {
  const urls = readUrls();
  if (!urls.length) {
    console.error("urls.txt is empty");
    process.exit(2);
  }

  if (!apiKey) {
    console.log("CHEWER_API_KEY not set; requesting demo key…");
    apiKey = await getDemoKey(baseUrl);
    console.log("Demo key issued (stored only in memory for this run).\n");
  }

  const results = [];

  for (const url of urls) {
    const { ok, status, json } = await chewPricing(url, { baseUrl, apiKey });
    if (!ok) {
      const err = json?.error;
      console.error(`[ERR] ${url}: ${err?.message || status}`);
      results.push({ url, ok: false, error: err || { status } });
      continue;
    }

    const packs = json?.data?.packs || {};
    const pricing = packs.pricing || null;
    results.push({ url, ok: true, pricing });
    console.log(`[OK] ${url} (confidence=${pricing?.confidence ?? "—"}, plans=${pricing?.plans?.length ?? 0})`);
  }

  const outDir = path.join(process.cwd(), "output");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "pricing.json");
  fs.writeFileSync(outPath, JSON.stringify({ generated_at: new Date().toISOString(), results }, null, 2), "utf8");

  console.log(`\nWrote: ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
