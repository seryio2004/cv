import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { services, origin } from "./servicios.mjs";

const read = (file) =>
  readFile(new URL("./dist/" + file, import.meta.url), "utf8");

test("El sitemap incluye solo las páginas públicas y todas son navegables", async () => {
  const paths = ["/", "/cv/", ...services.map((s) => "/" + s.slug + "/")];
  const sitemap = await read("sitemap.xml");
  assert.deepEqual(
    [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
    paths.map((p) => origin + p),
  );
  assert.ok(
    (await read("robots.txt")).includes("Sitemap: " + origin + "/sitemap.xml"),
  );
  const titles = new Set(),
    descriptions = new Set();
  for (const path of paths) {
    const html = await read(path.slice(1) + "index.html");
    assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'));
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    assert.doesNotMatch(html, /noindex/i);
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1].trim());
    descriptions.add(html.match(/name="description"\s+content="([^"]+)"/)[1]);
    if (path === "/cv/") continue;
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1],
    )["@graph"];
    assert.equal(
      graph.find((node) => node["@type"] === "Organization").url,
      origin + "/",
    );
    if (path !== "/") {
      assert.equal(
        graph.find((node) => node["@type"] === "Service").url,
        origin + path,
      );
      assert.ok(html.includes('href="/#consulta"'));
      assert.ok(html.includes("https://wa.me/34644936402"));
    }
    for (const [, link] of html.matchAll(/<a\s+href="(\/[^"]*|#[^"]*)"/g)) {
      const dest = new URL(link, origin + path);
      assert.ok(paths.includes(dest.pathname), link);
      if (dest.hash)
        assert.ok(
          (await read(dest.pathname.slice(1) + "index.html")).includes(
            'id="' + dest.hash.slice(1) + '"',
          ),
          link,
        );
    }
  }
  assert.equal(titles.size, paths.length);
  assert.equal(descriptions.size, paths.length);
});
