// Runs after both Vite builds: writes one HTML file per page, with its content
// and metadata already in place, plus the sitemap and llms.txt. See src/entry-server.tsx.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const serverDir = join(root, "dist-ssr");

const {
  render,
  LANGUAGES,
  PAGE_META,
  SITE_URL,
  getAlternates,
  getCanonicalUrl,
  getPageMeta,
  localizePath,
} = await import(pathToFileURL(join(serverDir, "entry-server.js")).href);

// Source module of each page, to find its chunks in the Vite manifest (keep in sync with src/router/pages.ts)
const PAGE_SOURCES = {
  "/": "src/pages/Home/Home.tsx",
  "/how-to-use": "src/pages/HowToUse/HowToUse.tsx",
  "/wrapped": "src/pages/Wrapped/Wrapped.tsx",
  "/lab": "src/pages/Lab/Lab.tsx",
  "/lab/compatibility": "src/pages/Lab/Compatibility/Compatibility.tsx",
  "/lab/monthly": "src/pages/Lab/Monthly/Monthly.tsx",
  "/lab/forgotten": "src/pages/Lab/Forgotten/Forgotten.tsx",
  "/lab/group": "src/pages/Lab/Group/Group.tsx",
  "/lab/roast": "src/pages/Lab/Roast/Roast.tsx",
  "/lab/rainbow": "src/pages/Lab/Rainbow/Rainbow.tsx",
  "/support": "src/pages/Support/Support.tsx",
  "/privacy": "src/pages/Privacy/Privacy.tsx",
  "/about": "src/pages/Articles/About.tsx",
  "/what-is-a-scrobble": "src/pages/Articles/WhatIsAScrobble.tsx",
  "/connect-your-player": "src/pages/Articles/ConnectYourPlayer.tsx",
};

const manifest = JSON.parse(await readFile(join(distDir, ".vite/manifest.json"), "utf8"));

// The page chunk plus the chunks it imports, minus the entry the template already loads
const collectPageAssets = (path) => {
  const source = PAGE_SOURCES[path];
  if (!source || !manifest[source]) {
    throw new Error(`prerender: no chunk found for ${path} (${source})`);
  }

  const scripts = new Set();
  const styles = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || scripts.has(chunk.file)) return;
    scripts.add(chunk.file);
    chunk.css?.forEach((file) => styles.add(file));
    chunk.imports?.forEach(visit);
  };
  visit(source);

  return { scripts: [...scripts], styles: [...styles] };
};

const escapeAttribute = (value) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Fails the build if the template changes and a tag stops matching
const replaceOrFail = (html, pattern, replacement, label) => {
  const found = typeof pattern === "string" ? html.includes(pattern) : pattern.test(html);
  if (!found) {
    throw new Error(`prerender: could not find ${label} in index.html`);
  }
  return html.replace(pattern, replacement);
};

const setMeta = (html, attribute, name, value) =>
  replaceOrFail(
    html,
    new RegExp(`(<meta\\s+${attribute}="${name}"\\s+content=")[^"]*(")`),
    `$1${escapeAttribute(value)}$2`,
    `${attribute}="${name}"`,
  );

const buildPage = (template, path, language, appHtml) => {
  const page = getPageMeta(path, language.code);
  const url = getCanonicalUrl(path, language.code);
  let html = template;

  html = replaceOrFail(html, /<html lang="[^"]*">/, `<html lang="${language.htmlLang}">`, "<html lang>");
  html = replaceOrFail(html, /<title>[^<]*<\/title>/, `<title>${escapeAttribute(page.title)}</title>`, "<title>");
  html = setMeta(html, "name", "description", page.description);
  html = setMeta(html, "property", "og:title", page.title);
  html = setMeta(html, "property", "og:description", page.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "name", "twitter:title", page.title);
  html = setMeta(html, "name", "twitter:description", page.description);
  html = replaceOrFail(html, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`, "canonical link");
  // Structured data describes the app as a whole, so it uses the home's text
  html = replaceOrFail(
    html,
    /("@type": "WebApplication",[^}]*?"description": )"[^"]*"/,
    `$1${JSON.stringify(getPageMeta("/", language.code).description)}`,
    "structured data description",
  );
  html = replaceOrFail(html, '<div id="root"></div>', `<div id="root">${appHtml}</div>`, "root element");

  // Without these the prerendered markup shows unstyled until the app loads the page chunk
  const { scripts, styles } = collectPageAssets(path);
  const headTags = [
    ...getAlternates(path).map(
      ({ hreflang, href }) => `<link rel="alternate" hreflang="${hreflang}" href="${href}">`,
    ),
    ...styles.map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...scripts.map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`),
  ].join("\n    ");
  html = replaceOrFail(html, "</head>", `    ${headTags}\n  </head>`, "</head>");

  return html;
};

const buildSitemap = (pageUrls) => {
  const today = new Date().toISOString().slice(0, 10);
  const urls = pageUrls
    .map((url) => `  <url>\n    <loc>${url}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
};

// Site summary for AI agents (https://llmstxt.org): the same pages as the sitemap, in Markdown
const buildLlmsTxt = () => {
  const sections = LANGUAGES.map((language) => {
    const links = PAGE_META.map(({ path }) => {
      const { title, description } = getPageMeta(path, language.code);
      return `- [${title}](${getCanonicalUrl(path, language.code)}): ${description}`;
    });
    return `## ${language.name}\n\n${links.join("\n")}\n`;
  });

  return `# Semaninha\n\n> ${getPageMeta("/", "en").description}\n\n${sections.join("\n")}`;
};

const template = await readFile(join(distDir, "index.html"), "utf8");

const pageUrls = [];

for (const language of LANGUAGES) {
  for (const { path } of PAGE_META) {
    const html = buildPage(template, path, language, await render(path, language.code));
    const urlPath = localizePath(path, language.code);
    // "/en/about" -> en/about.html, served without the extension by Vercel's cleanUrls
    const outFile = urlPath === "/" ? "index.html" : `${urlPath.slice(1)}.html`;
    await mkdir(dirname(join(distDir, outFile)), { recursive: true });
    await writeFile(join(distDir, outFile), html);
    pageUrls.push(getCanonicalUrl(path, language.code));
    console.log(`prerendered ${urlPath}`);
  }
}

await writeFile(join(distDir, "sitemap.xml"), buildSitemap(pageUrls));
await writeFile(join(distDir, "llms.txt"), buildLlmsTxt());
await rm(serverDir, { recursive: true, force: true });
// The manifest was only needed here; don't deploy it
await rm(join(distDir, ".vite"), { recursive: true, force: true });
console.log(`sitemap.xml and llms.txt written for ${SITE_URL}`);
