const ALLOWED_HOSTS = new Set(["guides.atharlogs.com", "athar-guides.pages.dev"]);
const HOST = "guides.atharlogs.com";

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin && ALLOWED_HOSTS.has(new URL(origin).hostname)
      ? origin
      : "https://guides.atharlogs.com",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function deviceClass(ua) {
  if (/bot|crawler|spider|preview|facebookexternalhit|slackbot|discordbot|telegrambot|whatsapp|skypeuripreview/i.test(ua)) return "bot";
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function nf(value) {
  return Number(value || 0).toLocaleString("en-US");
}

async function rows(env, sql, params = []) {
  const result = await env.DB.prepare(sql).bind(...params).all();
  return result.results || [];
}

function tableRows(items, labelKey, emptyLabel = "No data yet") {
  if (!items.length) return `<tr><td colspan="3" class="muted">${emptyLabel}</td></tr>`;
  return items.map((item) => (
    `<tr><td>${esc(item[labelKey] || "unknown")}</td>` +
    `<td class="num">${nf(item.visits)}</td><td class="num">${nf(item.pageviews)}</td></tr>`
  )).join("");
}

async function renderStats(env) {
  const today = new Date().toISOString().slice(0, 10);
  const baseParams = [HOST];
  const totals = (await env.DB.prepare(
    "SELECT COUNT(*) AS pageviews, COUNT(DISTINCT vid) AS visits FROM hits WHERE host = ? AND device != 'bot'"
  ).bind(...baseParams).first()) || {};
  const bots = (await env.DB.prepare(
    "SELECT COUNT(*) AS bots FROM hits WHERE host = ? AND device = 'bot'"
  ).bind(...baseParams).first()) || {};
  const todayRow = (await env.DB.prepare(
    "SELECT COUNT(*) AS pageviews, COUNT(DISTINCT vid) AS visits FROM hits WHERE host = ? AND device != 'bot' AND day = ?"
  ).bind(HOST, today).first()) || {};

  const referers = await rows(
    env,
    "SELECT referer, COUNT(*) AS pageviews, COUNT(DISTINCT vid) AS visits FROM hits WHERE host = ? AND device != 'bot' GROUP BY referer ORDER BY pageviews DESC LIMIT 8",
    baseParams
  );
  const countries = await rows(
    env,
    "SELECT country, COUNT(*) AS pageviews, COUNT(DISTINCT vid) AS visits FROM hits WHERE host = ? AND device != 'bot' GROUP BY country ORDER BY pageviews DESC LIMIT 8",
    baseParams
  );
  const devices = await rows(
    env,
    "SELECT device, COUNT(*) AS pageviews, COUNT(DISTINCT vid) AS visits FROM hits WHERE host = ? AND device != 'bot' GROUP BY device ORDER BY pageviews DESC",
    baseParams
  );
  const daily = (await rows(
    env,
    "SELECT day, COUNT(*) AS pageviews, COUNT(DISTINCT vid) AS visits FROM hits WHERE host = ? AND device != 'bot' GROUP BY day ORDER BY day DESC LIMIT 14",
    baseParams
  )).reverse();

  const dailyHtml = daily.length
    ? daily.map((d) => `<tr><td>${esc(d.day)}</td><td class="num">${nf(d.visits)}</td><td class="num">${nf(d.pageviews)}</td></tr>`).join("")
    : `<tr><td colspan="3" class="muted">No visits recorded yet.</td></tr>`;

  const updated = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Guide analytics · Athar</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#f7f7f7;color:#1d1d1f;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:640px;margin:0 auto;padding:28px 20px 56px}
.k{font:500 11px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.08em;color:#555558;text-transform:uppercase}
h1{margin-top:12px;font-size:clamp(28px,7vw,38px);line-height:1.05;letter-spacing:-.035em}
.sub{margin-top:10px;color:#555558;font-size:14px;line-height:1.5}
.cards{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:22px}
.card{border:1px solid rgba(21,21,24,.12);border-radius:14px;padding:14px 13px;background:#fff}
.card span{display:block;font:500 10px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;color:#555558}
.card b{display:block;margin-top:8px;font-size:28px;line-height:1;letter-spacing:-.035em}
h2{margin-top:28px;font-size:16px;letter-spacing:-.01em}
table{width:100%;border-collapse:collapse;margin-top:8px;font-size:14px}
td{padding:9px 0;border-bottom:1px solid rgba(21,21,24,.11)}
td.num{text-align:right;font:600 13px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:nowrap}
.muted{color:#777;font-size:13px}
.foot{margin-top:28px;color:#777;font-size:12px;line-height:1.6}
@media(max-width:360px){.card b{font-size:24px}}
</style>
</head>
<body>
<main>
<p class="k">Private · Guide analytics</p>
<h1>guides.atharlogs.com</h1>
<p class="sub">Since 30 Dec 2026 · cookieless · bots excluded · updated ${esc(updated)}</p>

<div class="cards">
  <div class="card"><span>Visitors</span><b>${nf(totals.visits)}</b></div>
  <div class="card"><span>Pageviews</span><b>${nf(totals.pageviews)}</b></div>
  <div class="card"><span>Today · visitors</span><b>${nf(todayRow.visits)}</b></div>
  <div class="card"><span>Today · pageviews</span><b>${nf(todayRow.pageviews)}</b></div>
</div>

<h2>Top referrers</h2>
<table><tr><td>Source</td><td class="num">Visitors</td><td class="num">Pageviews</td></tr>${tableRows(referers, "referer")}</table>

<h2>Countries</h2>
<table><tr><td>Country</td><td class="num">Visitors</td><td class="num">Pageviews</td></tr>${tableRows(countries, "country")}</table>

<h2>Devices</h2>
<table><tr><td>Device</td><td class="num">Visitors</td><td class="num">Pageviews</td></tr>${tableRows(devices, "device")}</table>

<h2>Daily</h2>
<table><tr><td>Day</td><td class="num">Visitors</td><td class="num">Pageviews</td></tr>${dailyHtml}</table>

<p class="foot">Private stats link. No cookies, no raw IPs stored; daily visitor hashes only. Bot hits excluded: ${nf(bots.bots)}.</p>
</main>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    if (request.method === "GET" && url.pathname === "/stats") {
      const key = url.searchParams.get("key") || "";
      if (!env.STATS_KEY || key !== env.STATS_KEY) return new Response("Not found", { status: 404 });
      return new Response(await renderStats(env), {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "x-robots-tag": "noindex, nofollow",
        },
      });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST" || url.pathname !== "/collect") {
      return new Response("Not found", { status: 404 });
    }

    let host = "";
    try {
      host = new URL(origin).hostname.toLowerCase();
    } catch (e) {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (!ALLOWED_HOSTS.has(host)) {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const contentLength = Number(request.headers.get("content-length") || "0");
    if (contentLength > 4096) {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    let data = {};
    try {
      data = await request.json();
    } catch (e) {
      data = {};
    }
    if (!data || typeof data !== "object") data = {};

    let path = String(data.p || "/").slice(0, 200);
    if (!path.startsWith("/")) path = "/" + path;

    let referer = "direct";
    const rawRef = String(data.r || "");
    if (rawRef) {
      try {
        referer = new URL(rawRef).hostname.toLowerCase().slice(0, 120) || "direct";
      } catch (e) {
        referer = "direct";
      }
    }

    const ua = request.headers.get("User-Agent") || "";
    const device = deviceClass(ua);
    const country = (request.cf && request.cf.country) || "";
    const ip = request.headers.get("CF-Connecting-IP") || "";
    const day = new Date().toISOString().slice(0, 10);
    const vid = (await sha256Hex(`${day}|${ip}|${ua}|athar-guides-v1`)).slice(0, 24);

    try {
      await env.DB.prepare(
        "INSERT INTO hits (ts, day, host, path, referer, country, device, vid) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      )
        .bind(Math.floor(Date.now() / 1000), day, host, path, referer, country, device, vid)
        .run();
    } catch (e) {
      return new Response("ok", { status: 204, headers: corsHeaders(origin) });
    }

    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  },
};
