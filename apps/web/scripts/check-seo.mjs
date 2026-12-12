#!/usr/bin/env node
/**
 * Post-build SEO gate. Scans prerendered HTML in .next/server/app and fails when a
 * page is missing a <title>, meta description, canonical or og:image, does not have
 * exactly one <h1>, or contains JSON-LD that isn't valid JSON. In a production build
 * (VERCEL_ENV=production) any localhost URL fails the build.
 * Usage: node scripts/check-seo.mjs [appDir]
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2] ?? ".next/server/app";
const SKIP = new Set(["_global-error.html"]);
const isProductionBuild = process.env.VERCEL_ENV === "production";
const LOCALHOST = /https?:\/\/(localhost|127\.0\.0\.1)[:/"]/;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
}

const count = (html, re) => (html.match(re) ?? []).length;
const problems = [];
const files = walk(root).filter((f) => !SKIP.has(relative(root, f)));

for (const file of files) {
  const html = readFileSync(file, "utf8");
  const page = relative(root, file);
  // Pages built as "not found" (e.g. /projects before any real project is published) carry status 404 in their .meta file.
  const meta = file.replace(/\.html$/, ".meta");
  const builtAs404 = existsSync(meta) && JSON.parse(readFileSync(meta, "utf8")).status === 404;
  const isNotFound = page === "_not-found.html" || builtAs404;
  const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const fail = (msg) => problems.push(`${page}: ${msg}`);

  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  if (!title) fail("missing <title>");
  else if (decode(title).length > 60) fail(`title over 60 characters (${decode(title).length}): ${decode(title)}`);
  if (!isNotFound) {
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    if (!description) fail("missing meta description");
    else if (decode(description).length > 160) fail(`meta description over 160 characters (${decode(description).length})`);
    if (!/<link rel="canonical" href="https?:\/\/[^"]+"/.test(html)) fail("missing absolute canonical");
    if (!/<meta property="og:image" content="[^"]+"/.test(html)) fail("missing og:image");
  }
  if (isProductionBuild && LOCALHOST.test(html)) fail("production build contains localhost URLs; set NEXT_PUBLIC_SITE_URL");
  const h1s = count(html, /<h1[\s>]/g);
  if (h1s !== 1 && !builtAs404) fail(`expected exactly one <h1>, found ${h1s}`);

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      if (data["@context"] !== "https://schema.org") fail("JSON-LD missing schema.org @context");
    } catch {
      fail("JSON-LD is not valid JSON");
    }
  }
}

if (files.length === 0) problems.push(`no HTML found under ${root}; did the build run?`);

if (problems.length) {
  console.error(`SEO check failed (${problems.length} problem${problems.length > 1 ? "s" : ""}):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`SEO check passed for ${files.length} pages.`);
