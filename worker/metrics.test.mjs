import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  authorized,
  cleanHit,
  createMetricsHandler,
  utcDay,
} from "./metrics.mjs";

const KEY = "a".repeat(64);
const HASH = createHash("sha256").update(KEY).digest("hex");
const ORIGIN = "https://srm.continuousdisintegration.com";

test("cleanHit valida visitas, eventos y excluye /agenda/", () => {
  const view = cleanHit(
    {
      path: "/automatizacion-whatsapp",
      device: "desktop",
      language: "es",
      referrer: "www.google.com",
      utm_source: "linkedin",
    },
    "ES",
    "srm.continuousdisintegration.com",
  );
  assert.deepEqual(view, {
    kind: "view",
    path: "/automatizacion-whatsapp/",
    dimensions: [
      ["page", "/automatizacion-whatsapp/"],
      ["device", "desktop"],
      ["country", "ES"],
      ["language", "es"],
      ["referrer", "google.com"],
      ["utm_source", "linkedin"],
    ],
  });

  const internal = cleanHit(
    {
      path: "/",
      device: "mobile",
      language: "es",
      referrer: "srm.continuousdisintegration.com",
    },
    "XX",
    "srm.continuousdisintegration.com",
  );
  assert.deepEqual(internal.dimensions, [
    ["page", "/"],
    ["device", "mobile"],
    ["country", "--"],
    ["language", "es"],
  ]);

  assert.equal(
    cleanHit(
      { path: "/agenda/", device: "desktop", language: "es" },
      "ES",
      "srm.continuousdisintegration.com",
    ),
    null,
  );
  assert.deepEqual(
    cleanHit(
      { path: "/", event: "outbound", detail: "wa.me/34644936402" },
      "ES",
      "srm.continuousdisintegration.com",
    ),
    {
      kind: "event",
      path: "/",
      name: "outbound",
      value: "wa.me/34644936402",
      amount: 1,
    },
  );
  assert.deepEqual(
    cleanHit(
      { path: "/crm-a-medida/", event: "read", value: 75 },
      "ES",
      "srm.continuousdisintegration.com",
    ),
    {
      kind: "event",
      path: "/crm-a-medida/",
      name: "read_75",
      value: "/crm-a-medida/",
      amount: 1,
    },
  );
});

test("authorized comprueba la clave Bearer por SHA-256", async () => {
  assert.equal(await authorized("Bearer " + KEY, HASH), true);
  assert.equal(await authorized("Bearer " + "b".repeat(64), HASH), false);
  assert.equal(await authorized(null, HASH), false);
  assert.equal(await authorized("Bearer " + KEY, ""), false);
});

test("createMetricsHandler gestiona /api/v y /api/s con filtros y permisos", async () => {
  const recorded = [];
  const now = Date.UTC(2026, 11, 14, 12, 0, 0);
  const today = utcDay(now);
  const handle = createMetricsHandler(() => now);
  const env = {
    STATS_KEY_SHA256: HASH,
    ASSETS: {
      async fetch(req) {
        const path = new URL(req.url).pathname;
        return new Response(null, {
          status: path === "/" || path === "/crm-a-medida/" ? 200 : 404,
        });
      },
    },
    METRICS: {
      idFromName: (name) => name,
      get: () => ({
        async fetch(req) {
          if (req.method === "POST") {
            recorded.push(await req.json());
            return new Response(null, { status: 204 });
          }
          return Response.json({
            from: today,
            to: today,
            days: [{ day: today, views: 1, visitors: 1 }],
            counts: [],
          });
        },
      }),
    },
  };

  // Bot ignored with 204
  const botRes = await handle(
    new Request(ORIGIN + "/api/v", {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Content-Type": "application/json",
        "User-Agent": "Googlebot/2.1",
      },
      body: JSON.stringify({ path: "/", device: "desktop", language: "es" }),
    }),
    env,
  );
  assert.equal(botRes.status, 204);
  assert.equal(recorded.length, 0);

  // Unpublished path rejected with 400
  const missingRes = await handle(
    new Request(ORIGIN + "/api/v", {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0",
        "CF-Connecting-IP": "198.51.100.1",
      },
      body: JSON.stringify({
        path: "/no-existe/",
        device: "desktop",
        language: "es",
      }),
    }),
    env,
  );
  assert.equal(missingRes.status, 400);

  // Valid view recorded
  const okRes = await handle(
    new Request(ORIGIN + "/api/v", {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0",
        "CF-Connecting-IP": "198.51.100.1",
      },
      body: JSON.stringify({
        path: "/crm-a-medida/",
        device: "desktop",
        language: "es",
      }),
    }),
    env,
  );
  assert.equal(okRes.status, 204);
  assert.equal(recorded.length, 1);
  assert.equal(recorded[0].hit.path, "/crm-a-medida/");

  // Unauthorized /api/s
  const unauth = await handle(
    new Request(`${ORIGIN}/api/s?desde=${today}&hasta=${today}`),
    env,
  );
  assert.equal(unauth.status, 401);

  // Authorized /api/s
  const stats = await handle(
    new Request(`${ORIGIN}/api/s?desde=${today}&hasta=${today}`, {
      headers: { Authorization: "Bearer " + KEY },
    }),
    env,
  );
  assert.equal(stats.status, 200);
  const data = await stats.json();
  assert.equal(data.days[0].views, 1);
});
