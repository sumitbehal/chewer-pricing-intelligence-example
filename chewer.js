import crypto from "node:crypto";

function joinUrl(base, pathname) {
  const trimmed = String(base || "").replace(/\/+$/, "");
  return `${trimmed}${pathname.startsWith("/") ? "" : "/"}${pathname}`;
}

export async function getDemoKey(baseUrl) {
  const url = joinUrl(baseUrl, "/v1/demo_key");
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const err = json?.error;
    throw new Error(err?.message || `Failed to issue demo key (${res.status}).`);
  }
  const key = String(json?.api_key || "").trim();
  if (!key) throw new Error("Demo key response missing api_key.");
  return key;
}

export async function chewPricing(url, opts = {}) {
  const baseUrl = String(opts.baseUrl || process.env.CHEWER_BASE_URL || "http://localhost:3000");
  const apiKey = String(opts.apiKey || process.env.CHEWER_API_KEY || "").trim();

  const traceId = crypto.randomUUID();
  const headers = {
    "content-type": "application/json",
    "x-chewer-client": "template-pricing/0.1.0",
    "x-chewer-trace-id": traceId,
    "x-chewer-attempt-index": "1",
    ...(apiKey ? { "x-api-key": apiKey } : {})
  };

  const payload = {
    url: String(url || ""),
    route: "auto",
    render_js: false,
    extract_packs: ["pricing"],
    max_tier_allowed: "hard",
    warn_on_tier_escalation: true
  };

  const res = await fetch(joinUrl(baseUrl, "/chew"), {
    method: "POST",
    headers,
    body: JSON.stringify(payload)
  });
  const json = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, json };
}
