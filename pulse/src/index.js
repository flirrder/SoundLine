import { DurableObject } from "cloudflare:workers";

const TTL_MS = 90 * 1000; // Drop sessions silent for 90+ seconds (ping interval is 45s).
const MAX_BODY_BYTES = 512;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function estimateTextWidth(text) {
  let width = 0;
  for (const ch of text) {
    if (ch === " " || ch === "·" || ch === "i" || ch === "l" || ch === "1" || ch === ".") {
      width += 4.5;
    } else if (ch >= "A" && ch <= "Z") {
      width += 7.2;
    } else if (/[А-Яа-яЁё]/.test(ch)) {
      width += 6.8;
    } else {
      width += 6.4;
    }
  }
  return Math.ceil(width);
}

function renderBadgeSvg(stats, lang) {
  const isRu = lang === "ru";
  const label = isRu ? "онлайн" : "online";
  const message = isRu
    ? `${stats.listening} слушают · ${stats.online} в сети`
    : `${stats.listening} listening · ${stats.online} online`;
  const color = stats.listening > 0 ? "#ff5500" : "#5f666d";

  const labelW = Math.max(48, estimateTextWidth(label) + 14);
  const dotSpace = 12;
  const msgW = Math.max(88, estimateTextWidth(message) + 16 + dotSpace);
  const totalW = labelW + msgW;
  const labelX = (labelW / 2).toFixed(1);
  const dotX = (labelW + 10).toFixed(1);
  const msgX = (labelW + dotSpace + (msgW - dotSpace) / 2).toFixed(1);
  const safeLabel = escapeXml(label);
  const safeMsg = escapeXml(message);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="20" role="img" aria-label="${safeLabel}: ${safeMsg}">
  <title>${safeLabel}: ${safeMsg}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${totalW}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${labelW}" height="20" fill="#444"/>
    <rect x="${labelW}" width="${msgW}" height="20" fill="${color}"/>
    <rect width="${totalW}" height="20" fill="url(#s)"/>
  </g>
  <circle cx="${dotX}" cy="10" r="3" fill="${stats.listening > 0 ? "#fff" : "#d0d5d9"}"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${labelX}" y="14">${safeLabel}</text>
    <text x="${msgX}" y="14">${safeMsg}</text>
  </g>
</svg>`;
}

function sanitizeVersion(raw) {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 32);
}

export class OnlineCounter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        sid TEXT PRIMARY KEY,
        last_seen INTEGER NOT NULL,
        listening INTEGER NOT NULL,
        platform TEXT NOT NULL,
        version TEXT NOT NULL
      )
    `);
  }

  prune(now) {
    const cutoff = now - TTL_MS;
    this.sql.exec("DELETE FROM sessions WHERE last_seen < ?", cutoff);
  }

  buildStats(now) {
    this.prune(now);
    const rows = this.sql.exec("SELECT listening, platform, version FROM sessions").toArray();
    let listening = 0;
    let win = 0;
    let android = 0;
    const versions = {};

    for (const row of rows) {
      if (row.listening) listening++;
      if (row.platform === "win") win++;
      else if (row.platform === "android") android++;
      if (row.version) {
        versions[row.version] = (versions[row.version] || 0) + 1;
      }
    }

    return {
      online: rows.length,
      listening,
      win,
      android,
      versions,
      updatedAt: new Date(now).toISOString(),
    };
  }

  async fetch(request) {
    const url = new URL(request.url);
    const now = Date.now();

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method === "POST" && url.pathname === "/ping") {
      let body;
      try {
        const text = await request.text();
        if (text.length > MAX_BODY_BYTES) {
          return jsonResponse({ error: "payload too large" }, 413);
        }
        body = JSON.parse(text);
      } catch {
        return jsonResponse({ error: "invalid json" }, 400);
      }

      const sid = typeof body?.sid === "string" ? body.sid.trim() : "";
      if (sid.length < 8 || sid.length > 64) {
        return jsonResponse({ error: "invalid sid" }, 400);
      }

      const platform = body.platform === "android" ? "android" : "win";
      const listening = body.listening ? 1 : 0;
      const version = sanitizeVersion(body.version);

      this.prune(now);
      this.sql.exec(
        `INSERT INTO sessions (sid, last_seen, listening, platform, version)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(sid) DO UPDATE SET
           last_seen = excluded.last_seen,
           listening = excluded.listening,
           platform = excluded.platform,
           version = excluded.version`,
        sid,
        now,
        listening,
        platform,
        version
      );

      const stats = this.buildStats(now);
      return jsonResponse({ ok: true, ...stats });
    }

    if (request.method === "POST" && url.pathname === "/bye") {
      try {
        const text = await request.text();
        if (text.length <= MAX_BODY_BYTES) {
          const body = JSON.parse(text);
          const sid = typeof body?.sid === "string" ? body.sid.trim() : "";
          if (sid) {
            this.sql.exec("DELETE FROM sessions WHERE sid = ?", sid);
          }
        }
      } catch {
        // Ignore malformed bye payload.
      }
      return jsonResponse({ ok: true });
    }

    if (request.method === "GET" && url.pathname === "/stats") {
      return jsonResponse(this.buildStats(now), 200, {
        "Cache-Control": "no-cache, max-age=0, must-revalidate",
      });
    }

    if (request.method === "GET" && url.pathname === "/badge.json") {
      const s = this.buildStats(now);
      const isRu = url.searchParams.get("lang") !== "en";
      return jsonResponse(
        {
          schemaVersion: 1,
          label: isRu ? "онлайн" : "online",
          message: isRu
            ? `${s.listening} слушают · ${s.online} в сети`
            : `${s.listening} listening · ${s.online} online`,
          color: s.listening > 0 ? "ff5500" : "5f666d",
        },
        200,
        { "Cache-Control": "no-cache, max-age=0, must-revalidate" }
      );
    }

    if (request.method === "GET" && url.pathname === "/badge.svg") {
      const s = this.buildStats(now);
      const lang = url.searchParams.get("lang") === "ru" ? "ru" : "en";
      return new Response(renderBadgeSvg(s, lang), {
        status: 200,
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "no-cache, no-store, max-age=0, must-revalidate",
          "Pragma": "no-cache",
          ...CORS_HEADERS,
        },
      });
    }

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return jsonResponse({ service: "soundline-pulse", ok: true, ...this.buildStats(now) });
    }

    return jsonResponse({ error: "not found" }, 404);
  }
}

export default {
  async fetch(request, env) {
    const id = env.ONLINE.idFromName("global");
    const stub = env.ONLINE.get(id);
    return stub.fetch(request);
  },
};
