// Build-time prerender: renders each route to static HTML with
// per-route title/description/OG tags, so crawlers that never
// execute JS still see the full content.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { render, pageFileFor } = await import(pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href);

const BASE = "/";
const SITE = "https://tao-ximing.github.io/";

const readJson = (file) => JSON.parse(readFileSync(path.join(root, "src", "content", file), "utf8"));
const home = readJson("home.json");
const NOTE_SLUGS = ["ai-motivation"];
const PROJECT_SLUGS = ["sales-order-automation", "sales-order-copilot", "property-legal-assistant", "school-management"];

const ROUTES = [
  {
    slug: "",
    title: "Ximing Tao",
    description: `Ximing Tao ${home.tagline.replace(/^I /, "")}`,
  },
  ...home.sections.map((s) => ({ slug: s.slug, title: `${s.title} · Ximing Tao`, description: s.note })),
  ...PROJECT_SLUGS.map((slug) => {
    const project = readJson(`projects/${slug}.json`);
    return { slug: `projects/${slug}`, title: `${project.name} · Ximing Tao`, description: project.summary };
  }),
  ...NOTE_SLUGS.map((slug) => {
    const note = readJson(`notes/${slug}.json`);
    return { slug: `notes/${slug}`, title: `${note.title} · Ximing Tao`, description: note.summary };
  }),
  {
    slug: "palette",
    title: "Palette console · Ximing Tao",
    description: "Recolour this site: pick a preset or tune each colour, with live WCAG contrast checks.",
  },
];

const template = readFileSync(path.join(root, "dist", "index.html"), "utf8");

const manifest = JSON.parse(readFileSync(path.join(root, "dist", ".vite", "manifest.json"), "utf8"));
const entryKey = Object.keys(manifest).find((key) => manifest[key].isEntry);

// Static-import closure of a manifest chunk, including the chunk itself.
const staticClosure = (key, seen = new Set()) => {
  if (seen.has(key)) return seen;
  seen.add(key);
  for (const dep of manifest[key].imports ?? []) staticClosure(dep, seen);
  return seen;
};

// Vite already references the entry and modulepreloads its static imports.
const entryChunks = staticClosure(entryKey);

const preloadLinks = (pageKey) =>
  [...staticClosure(pageKey)]
    .filter((key) => !entryChunks.has(key))
    .map((key) => `    <link rel="modulepreload" crossorigin href="${BASE}${manifest[key].file}">
`)
    .join("");

const escapeAttr = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const replaceMeta = (html, marker, value) =>
  html.replace(new RegExp(`(${marker}[\\s\\S]{0,30}?content=")[^"]*`), `$1${value}`);

for (const route of ROUTES) {
  const routePath = BASE + route.slug;
  const appHtml = await render(routePath);
  const canonical = SITE + (route.slug ? `${route.slug}/` : "");

  let html = template.replace("<!--app-html-->", appHtml);
  html = html.replace("</head>", `${preloadLinks(pageFileFor(routePath))}  </head>`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${route.title}</title>`);
  html = replaceMeta(html, 'name="description"', escapeAttr(route.description));
  html = replaceMeta(html, 'property="og:title"', escapeAttr(route.title));
  html = replaceMeta(html, 'property="og:description"', escapeAttr(route.description));
  html = replaceMeta(html, 'property="og:url"', canonical);
  html = replaceMeta(html, 'name="twitter:title"', escapeAttr(route.title));
  html = replaceMeta(html, 'name="twitter:description"', escapeAttr(route.description));

  const dir = path.join(root, "dist", route.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.html"), html);
  console.log(`prerendered /${route.slug}`);
}

// SPA fallback for unknown paths on GitHub Pages. It must not carry any
// prerendered route: an empty root makes entry-client mount with createRoot
// instead of hydrating markup that belongs to a different URL.
writeFileSync(path.join(root, "dist", "404.html"), template.replace("<!--app-html-->", ""));
console.log("wrote 404.html");
