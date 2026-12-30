const ALLOWED_HOSTS = new Set(["guides.atharlogs.com", "athar-guides.pages.dev"]);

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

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
