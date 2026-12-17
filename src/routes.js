import { assetBase } from "./shared/site.js";

/**
 * @typedef {import("react").ComponentType} PageComponent
 * @typedef {{ file: string, load: () => Promise<{ default: PageComponent }> }} PageModule
 */

// `file` is the module's key in the Vite build manifest (path from the
// project root); scripts/prerender.mjs uses it to emit modulepreload hints.
const HOME = { file: "src/pages/Home.jsx", load: () => import("./pages/Home.jsx") };
const PROJECT = { file: "src/pages/Project.jsx", load: () => import("./pages/Project.jsx") };
const SECTION = { file: "src/pages/Section.jsx", load: () => import("./pages/Section.jsx") };
const NOTE = { file: "src/pages/Note.jsx", load: () => import("./pages/Note.jsx") };

/** @type {Record<string, PageModule>} */
const PAGES = {
  "": HOME,
  work: SECTION,
  notes: SECTION,
  side: SECTION,
  exp: { file: "src/pages/Exp.jsx", load: () => import("./pages/Exp.jsx") },
  "projects/sales-order-automation": PROJECT,
  "projects/sales-order-copilot": PROJECT,
  "projects/property-legal-assistant": PROJECT,
  "projects/school-management": PROJECT,
  "notes/ai-motivation": NOTE,
  palette: { file: "src/pages/Palette.jsx", load: () => import("./pages/Palette.jsx") },
};

// Old project URLs that were shared before the 2026 redesign.
const ALIASES = {
  "projects/orderops": "projects/sales-order-automation",
  "projects/knowledgeguard": "projects/property-legal-assistant",
};

export const ROUTE_TITLES = {
  "": "Ximing Tao",
  work: "Work · Ximing Tao",
  notes: "Notes · Ximing Tao",
  side: "Side · Ximing Tao",
  exp: "Exp · Ximing Tao",
  "projects/sales-order-automation": "Sales Order Automation · Ximing Tao",
  "projects/sales-order-copilot": "Sales Order Copilot · Ximing Tao",
  "projects/property-legal-assistant": "Property Legal Assistant · Ximing Tao",
  "projects/school-management": "School Management · Ximing Tao",
  "notes/ai-motivation": "AI Removed the Friction of Learning, Not the Problem of Motivation · Ximing Tao",
  palette: "Palette console · Ximing Tao",
};

/**
 * @param {string} pathname
 * @returns {string} route slug without leading/trailing slashes ("" is home)
 */
export function pathToSlug(pathname) {
  let path = pathname;
  if (path.startsWith(assetBase)) path = path.slice(assetBase.length);
  const slug = path.replace(/^\/+/, "").replace(/\/+$/, "");
  if (Object.hasOwn(ALIASES, slug)) return ALIASES[slug];
  // Unknown slugs render the home page.
  return Object.hasOwn(PAGES, slug) ? slug : "";
}

/**
 * @param {string} slug  a slug returned by pathToSlug
 * @returns {PageModule}
 */
export function pageModuleFor(slug) {
  return PAGES[slug] ?? HOME;
}

/**
 * Resolves the page component for a slug. Repeat calls reuse the module
 * system's cache, so this doubles as a prefetch.
 * @param {string} slug
 * @returns {Promise<PageComponent>}
 */
export async function loadRoute(slug) {
  const module = await pageModuleFor(slug).load();
  return module.default;
}
