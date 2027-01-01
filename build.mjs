const origin = "https://srm.continuousdisintegration.com";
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
  "assets/ascii.js",
  "portfolio.css",
  "assets/sky.webp",
  "assets/trailers/bassnet.webp",
  ...["bassnet", "gantry", "bassdojo", "sampler", "synthdojo", "trimcart"].map(
    (name) => "assets/trailers/" + name + ".mp4",
  ),
  "robots.txt",
  "assets/portfolio.js",
  "assets/gantry.png",
  "reserva/index.html",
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
  "assets/favicon.svg",
  "assets/mark.svg",
  "assets/mastil.webp",
  "assets/synthdojo.webp",
  "assets/sampler-3d.webp",
  "assets/srm-labs.png",
];
const generated = new Map();
const urls = ["/", "/cv/"];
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
      ? ["assets", "assets/trailers", "cv", "agenda", "reserva"].includes(name)
      : files.includes(name))
  ) {
    throw new Error("Archivo inesperado en dist: " + name);
  }
}
const cfToken = process.env.CF_WEB_ANALYTICS_TOKEN?.trim() ?? "";
if (cfToken && !/^[a-f0-9]{32}$/.test(cfToken)) {
  throw new Error(
    "CF_WEB_ANALYTICS_TOKEN no tiene 32 caracteres hexadecimales",
  );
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
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Sergio Rodríguez Martínez",
  url: origin + "/",
  sameAs: [
    "https://github.com/seryio2004",
    "https://continuousdisintegration.com/",
  ],
};
for (const file of files) {
  const output = "dist/" + file;
  await mkdir(dirname(output), { recursive: true });
  if (generated.has(file)) {
    await writeFile(output, generated.get(file));
  } else if (file === "index.html" || file === "cv/index.html") {
    let html = await readFile(file, "utf8");
    if (file === "index.html") {
      html = html.replace(
        "</head>",
        `  <script type="application/ld+json">${JSON.stringify(person)}</script>\n  </head>`,
      );
    }
    await writeFile(output, injectAnalytics(html));
  } else await copyFile(file, output);
}
for (const file of files.filter((name) => name.endsWith(".html"))) {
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
