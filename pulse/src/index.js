import { DurableObject } from "cloudflare:workers";

const TTL_MS = 3 * 60 * 1000; // Drop sessions silent for 3+ minutes.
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

function sanitizeVersion(raw) {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 32);
}

export class OnlineCounter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sessions = new Map(); // sid -> { lastSeen, listening, platform, version }
  }

  prune(now) {
    for (const [sid, entry] of this.sessions) {
      if (now - entry.lastSeen > TTL_MS) {
        this.sessions.delete(sid);
      }
    }
  }

  buildStats(now) {
    this.prune(now);
    let listening = 0;
    let win = 0;
    let android = 0;
    const versions = {};

    for (const entry of this.sessions.values()) {
      if (entry.listening) listening++;
      if (entry.platform === "win") win++;
      else if (entry.platform === "android") android++;
      if (entry.version) {
        versions[entry.version] = (versions[entry.version] || 0) + 1;
      }
    }

    return {
      online: this.sessions.size,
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
      const listening = Boolean(body.listening);
      const version = sanitizeVersion(body.version);

      this.prune(now);
      this.sessions.set(sid, {
        lastSeen: now,
        listening,
        platform,
        version,
      });

      const stats = this.buildStats(now);
      return jsonResponse({ ok: true, ...stats });
    }

    if (request.method === "POST" && url.pathname === "/bye") {
      try {
        const text = await request.text();
        if (text.length <= MAX_BODY_BYTES) {
          const body = JSON.parse(text);
          const sid = typeof body?.sid === "string" ? body.sid.trim() : "";
          if (sid) this.sessions.delete(sid);
        }
      } catch {
        // Ignore malformed bye payload.
      }
      return jsonResponse({ ok: true });
    }

    if (request.method === "GET" && url.pathname === "/stats") {
      return jsonResponse(this.buildStats(now), 200, {
        "Cache-Control": "public, max-age=30",
      });
    }

    if (request.method === "GET" && url.pathname === "/badge.json") {
      const s = this.buildStats(now);
      return jsonResponse(
        {
          schemaVersion: 1,
          label: "онлайн",
          message: `${s.listening} слушают · ${s.online} в сети`,
          color: s.listening > 0 ? "ff5500" : "666666",
        },
        200,
        { "Cache-Control": "public, max-age=30" }
      );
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
