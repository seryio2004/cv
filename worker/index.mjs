import { days, quarter } from "./schedule.mjs";
import { createMetricsHandler } from "./metrics.mjs";
import { serveVideo } from "./range.mjs";
export { Metrics } from "./metrics-store.mjs";

const handleMetrics = createMetricsHandler();
const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex",
  "X-Content-Type-Options": "nosniff",
};
const json = (value, status = 200) => Response.json(value, { status, headers });
const fail = (error, status = 400) => json({ error }, status);
async function hash(value) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (/^\/assets\/trailers\/[^/]+\.mp4$/.test(url.pathname))
      return serveVideo(request, env.ASSETS);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (url.pathname === "/api/v" || url.pathname === "/api/s") {
      return handleMetrics(request, env);
    }
    if (!env.ADMIN_HASH) return fail("Agenda aún no disponible.", 503);
    if (
      request.method === "POST" &&
      (request.headers.get("Origin") !== url.origin ||
        request.headers.get("Content-Type") !== "application/json")
    )
      return fail("Origen no válido.", 403);
    try {
      return await env.BOOKINGS.get(env.BOOKINGS.idFromName("consultas")).fetch(
        request,
      );
    } catch {
      return fail("La agenda no está disponible. Inténtalo más tarde.", 503);
    }
  },
};

export class Bookings {
  constructor(ctx, env) {
    this.store = ctx.storage;
    this.env = env;
    this.sql = ctx.storage.sql;
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS calls (slot INTEGER PRIMARY KEY, name TEXT, phone TEXT UNIQUE, code TEXT UNIQUE)",
    );
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY, hits INTEGER, expires INTEGER)",
    );
  }
  clean() {
    this.sql.exec("DELETE FROM calls WHERE slot <= ?", Date.now() - day);
    this.sql.exec("DELETE FROM limits WHERE expires <= ?", Date.now());
  }
  async alarm() {
    this.clean();
    if (
      this.sql
        .exec("SELECT 1 FROM calls UNION ALL SELECT 1 FROM limits LIMIT 1")
        .toArray().length
    )
      await this.store.setAlarm(Date.now() + 3600000);
  }
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (req.method === "GET" && path === "/api/slots") {
      const busy = new Set(
        this.sql
          .exec("SELECT slot FROM calls")
          .toArray()
          .map((r) => r.slot),
      );
      return json(
        days(Date.now()).map((d) => ({
          ...d,
          times: d.times.filter((t) => !busy.has(t)),
        })),
      );
    }
    if (
      req.method !== "POST" ||
      !["/api/book", "/api/cancel", "/api/agenda"].includes(path)
    )
      return fail("Ruta no encontrada.", 404);
    if (!req.body || Number(req.headers.get("Content-Length")) > 2048)
      return fail("Solicitud no válida.");
    let data;
    try {
      const reader = req.body.getReader();
      const decoder = new TextDecoder();
      let size = 0,
        raw = "";
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        size += chunk.value.byteLength;
        if (size > 2048) return fail("Solicitud demasiado larga.", 413);
        raw += decoder.decode(chunk.value, { stream: true });
      }
      data = JSON.parse(raw + decoder.decode());
    } catch {
      return fail("Solicitud no válida.");
    }
    if (!data || typeof data !== "object") return fail("Solicitud no válida.");
    const admin = path === "/api/agenda";
    const authorized =
      admin &&
      (await hash(req.headers.get("Authorization") || "")) ===
        this.env.ADMIN_HASH;
    const id = await hash(
      this.env.ADMIN_HASH + path + req.headers.get("CF-Connecting-IP"),
    );
    if (!(await this.store.getAlarm()))
      await this.store.setAlarm(Date.now() + 3600000);
    if (!authorized) {
      const { hits } = this.sql
        .exec(
          "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET hits=CASE WHEN expires<=? THEN 1 ELSE hits+1 END, expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING hits",
          id,
          Date.now() + 900000,
          Date.now(),
          Date.now(),
        )
        .one();
      if (hits > 8) return fail("Demasiados intentos. Espera 15 minutos.", 429);
      if (admin) return fail("Contraseña incorrecta.", 401);
    }
    const { slot, action } = data;
    if (admin && action === "list") {
      return json({
        days: days(Date.now()),
        calls: this.sql
          .exec(
            "SELECT slot,name,phone FROM calls WHERE slot>? ORDER BY slot",
            Date.now() - quarter,
          )
          .toArray(),
      });
    }
    if (path === "/api/cancel") {
      if (typeof data.code !== "string" || data.code.length !== 64)
        return fail("Enlace no válido.");
      const code = await hash(data.code);
      const result = this.sql.exec(
        "DELETE FROM calls WHERE code=? AND slot>?",
        code,
        Date.now(),
      );
      return result.rowsWritten
        ? json({ ok: true })
        : fail("La cita ya no está activa.", 404);
    }
    if (
      !Number.isSafeInteger(slot) ||
      !days(Date.now()).some((d) => d.times.includes(slot))
    )
      return fail("Ese horario ya no está disponible.", 409);
    if (admin && action === "remove") {
      const result = this.sql.exec(
        "DELETE FROM calls WHERE slot=? AND phone IS ?",
        slot,
        data.phone ?? null,
      );
      return result.rowsWritten
        ? json({ ok: true })
        : fail("La agenda ha cambiado. Actualízala.", 409);
    }
    if (admin && action === "block") {
      return this.sql.exec("INSERT OR IGNORE INTO calls(slot) VALUES(?)", slot)
        .rowsWritten
        ? json({ ok: true })
        : fail("La hora ya está ocupada.", 409);
    }
    if (admin) return fail("Acción desconocida.");
    const name = typeof data.name === "string" ? data.name.trim() : "";
    let phone =
      typeof data.phone === "string"
        ? data.phone.replace(/[\s()-]/g, "").replace(/^00/, "+")
        : "";
    if (/^[6789]\d{8}$/.test(phone)) phone = "+34" + phone;
    if (
      data.company ||
      !/^\p{L}[\p{L}\p{M} .’'-]{0,69}$/u.test(name) ||
      !/^\+[1-9]\d{7,14}$/.test(phone) ||
      (phone.startsWith("+34") && !/^\+34[6789]\d{8}$/.test(phone))
    )
      return fail("Revisa tu nombre y el teléfono con prefijo internacional.");
    const code = (crypto.randomUUID() + crypto.randomUUID()).replaceAll(
      "-",
      "",
    );
    const digest = await hash(code);
    if (slot <= Date.now()) return fail("Esa hora ha pasado.", 409);
    // A single atomic insert covers both races for the same time and duplicate phone numbers.
    this.sql.exec(
      "DELETE FROM calls WHERE phone=? AND slot<=?",
      phone,
      Date.now() - quarter,
    );
    const result = this.sql.exec(
      "INSERT OR IGNORE INTO calls VALUES(?,?,?,?)",
      slot,
      name,
      phone,
      digest,
    );
    return result.rowsWritten
      ? json({ slot, code }, 201)
      : fail(
          "El horario se ha ocupado o ya tienes una cita pendiente. Revisa tu agenda o escríbeme.",
          409,
        );
  }
}
const day = 86400000;
