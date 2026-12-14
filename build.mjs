import { services, origin, render, schema } from "./servicios.mjs";
import {
  writeFile,
  mkdir,
  copyFile,
  readdir,
  readFile,
} from "node:fs/promises";
import { dirname, relative, join } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(dirname(fileURLToPath(import.meta.url)));
// Only public files belong in the static deployment.
const files = [
  "index.html",
  "404.html",
  "style.css",
  "knot.js",
  "robots.txt",
  "assets/ahorro.js",
  "_headers",
  "cv/index.html",
  "cv/print.js",
  "assets/booking.js",
  "assets/calendar.js",
  "assets/metrics.js",
  "agenda/index.html",
  "agenda/agenda.js",
  "cv/sergio-rodriguez.pdf",
  "assets/OFL.txt",
  "assets/audio.webp",
  "assets/geist-latin.woff2",
  "assets/geist-mono-latin.woff2",
  "assets/mark.svg",
  "assets/mastil.webp",
  "assets/nudo.webp",
  "assets/sampler-3d.webp",
  "assets/srm-labs.png",
];
const generated = new Map(
  services.map((service) => [service.slug + "/index.html", render(service)]),
);
const urls = [
  "/",
  "/cv/",
  ...services.map((service) => "/" + service.slug + "/"),
];
generated.set(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls
      .map((path) => "  <url><loc>" + origin + path + "</loc></url>")
      .join("\n") +
    "\n</urlset>\n",
);
files.push(...generated.keys());
await mkdir("dist", { recursive: true });
const existing = await readdir("dist", {
  recursive: true,
  withFileTypes: true,
});
for (const item of existing) {
  const name = relative("dist", join(item.parentPath, item.name));
  if (
    item.isSymbolicLink() ||
    !(item.isDirectory()
      ? ["assets", "cv", "agenda", ...services.map((s) => s.slug)].includes(
          name,
        )
      : files.includes(name))
  ) {
    throw new Error("Archivo inesperado en dist: " + name);
  }
}
const cfToken = process.env.CF_WEB_ANALYTICS_TOKEN?.trim() ?? "";
if (cfToken && !/^[a-f0-9]{32}$/.test(cfToken)) {
  throw new Error("CF_WEB_ANALYTICS_TOKEN no tiene 32 caracteres hexadecimales");
}
const analyticsTags = [
  '    <script defer src="/assets/metrics.js"></script>',
  cfToken
    ? `    <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${cfToken}"}'></script>`
    : "",
]
  .filter(Boolean)
  .join("\n");
const injectAnalytics = (html) =>
  html.replace("</body>", analyticsTags + "\n  </body>");
const publicHtml = new Set([
  "index.html",
  "cv/index.html",
  ...services.map((s) => s.slug + "/index.html"),
]);
for (const file of files) {
  await mkdir(dirname("dist/" + file), { recursive: true });
  if (generated.has(file)) {
    const content = generated.get(file);
    await writeFile(
      "dist/" + file,
      publicHtml.has(file) ? injectAnalytics(content) : content,
    );
  } else if (file === "index.html") {
    const home = await readFile(file, "utf8");
    for (const service of services)
      if (!home.includes('href="/' + service.slug + '/"'))
        throw Error("Falta enlace a " + service.slug);
    await writeFile(
      "dist/" + file,
      injectAnalytics(home.replace("</head>", schema() + "\n  </head>")),
    );
  } else if (file === "cv/index.html") {
    const cv = await readFile(file, "utf8");
    await writeFile("dist/" + file, injectAnalytics(cv));
  } else await copyFile(file, "dist/" + file);
}
for (const file of [
  "index.html",
  "cv/index.html",
  "agenda/index.html",
  "404.html",
  ...services.map((s) => s.slug + "/index.html"),
]) {
  const html = await readFile("dist/" + file, "utf8");
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const target = new URL(
      url,
      "https://srm.continuousdisintegration.com/" + file,
    );
    if (target.host !== "srm.continuousdisintegration.com") continue;
    const path =
      target.pathname.slice(1).replace(/\/$/, "/index.html") || "index.html";
    if (!files.includes(path))
      throw new Error("Enlace local sin destino: " + url);
  }
}
console.log(files.length, "archivos listos en dist/");
