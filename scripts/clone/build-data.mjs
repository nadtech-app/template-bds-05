// Usage: node scripts/clone/build-data.mjs <raw-html-dir>
// Turns crawled WordPress HTML into src/data/{site,pages}.json + local CSS/fonts under public/site/.
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";

const ORIGIN = process.env.SOURCE_ORIGIN;
if (!ORIGIN) throw new Error("Set SOURCE_ORIGIN to the origin of the imported pages.");
const rawDir = process.argv[2];
if (!rawDir) throw new Error("usage: build-data.mjs <raw-html-dir>");

// Detect the upstream asset mount from the captured homepage.
const sampleHtml = await readFile(path.join(rawDir, "index.html"), "utf8").catch((error) => {
  if (error.code === "ENOENT") return "";
  throw error;
});
const contentRoot = sampleHtml.match(/(\/[a-z0-9-]+)\/(?:uploads|plugins|themes)\//i)?.[1] ?? "/content";

// Contact info comes from https://nadtech.app/ (it publishes no street address, only a map pin in HCMC).
const NAD = {
  phone: "0859571638",
  phoneDisplay: "0859 571 638",
  email: "nad.duyna@gmail.com",
  address: "TP. Hồ Chí Minh",
  map: "https://www.google.com/maps/search/?api=1&query=10.8760099%2C106.6060001",
  facebook: "https://www.facebook.com/Saccapabha",
  zalo: "https://zalo.me/0859571638",
};

const between = (s, a, b) => {
  const i = s.indexOf(a);
  if (i < 0) return "";
  const j = s.indexOf(b, i);
  return s.slice(i, j < 0 ? undefined : j + b.length);
};
const innerOf = (s, open, close) => {
  const block = between(s, open, close);
  return block.slice(block.indexOf(">") + 1, -close.length);
};
const meta = (h, re) => h.match(re)?.[1]?.trim() ?? "";
const decode = (s) => s.replace(/&#8211;/g, "–").replace(/&#038;|&amp;/g, "&").replace(/&#8217;/g, "’").replace(/&quot;/g, '"');

export function clean(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, "")
    .replace(/\s(srcset|sizes)=("[^"]*"|'[^']*')/gi, "")
    .replaceAll(ORIGIN, "")
    .replace(/url\(&quot;([^&]*)&quot;\)/g, "url($1)")
    // images must be absolute so localize-images.mjs picks them up
    .replace(new RegExp(String.raw`(["'(\s])${contentRoot}/uploads/`, "g"), `$1${ORIGIN}${contentRoot}/uploads/`)
    .replace(/\sdata-bg=("[^"]*")/g, "")
    // contact info -> nadtech.app
    .replace(/tel:[0-9.+ ]+/g, `tel:${NAD.phone}`)
    .replace(/0981[.\s]?427[.\s]?229/g, NAD.phoneDisplay)
    .replace(/mailto:[^"']+/g, `mailto:${NAD.email}`)
    .replace(/[\w.+-]+@(?:[\w-]+\.)+(?:vn|com)/g, (m) => (m === NAD.email ? m : NAD.email))
    .replace(/https:\/\/www\.google\.com\/maps\/embed\?pb=[^"']+/g, "https://www.google.com/maps?q=10.8760099%2C106.6060001&amp;output=embed")
    .replace(/54 đường C1, Phường 13, Quận Tân Bình, Hồ Chí Minh/g, NAD.address)
    .replace(/(data-label="Facebook"[^>]*?)href="#"|href="#"([^>]*?data-label="Facebook")/g, (m) => m.replace('href="#"', `href="${NAD.facebook}"`))
    .replace(/<a\s[^>]*data-label="(TikTok|YouTube|Instagram|Twitter)"[^>]*>[\s\S]*?<\/a>/g, "")
    .replace(/>NAD</g, ">NAD Technologies<")
    .replace(/\/NAD-brand\/logo-white\.svg/g, "/images/logo-white.webp")
    .replace(/href="\/F&#038;B%20bán%20lẻ"/g, 'href="/chuyen-muc/thiet-ke/fb-ban-le"');
}

// self-check of the contact rewrite
assert.equal(clean('<a href="tel:0981427229">0981.427.229</a>'), `<a href="tel:${NAD.phone}">${NAD.phoneDisplay}</a>`);
assert.equal(clean("hello@example.com"), NAD.email);
assert.ok(clean(`<img src="${contentRoot}/uploads/a.jpg">`).includes(`${ORIGIN}${contentRoot}/uploads/a.jpg`));

const files = (await readdir(rawDir)).filter((f) => f.endsWith(".html"));
const pages = {};
let home;
for (const f of files) {
  const h = await readFile(path.join(rawDir, f), "utf8");
  // ".html" stripped from post URLs; next.config.ts rewrites them back
  const route = f === "index.html" ? "/" : "/" + f.replace(/(\.html)+$/, "").replaceAll("__", "/");
  if (f === "index.html") home = h;
  pages[route] = {
    title: decode(meta(h, /<title>([^<]*)<\/title>/)),
    description: decode(meta(h, /<meta name="description" content="([^"]*)"/)),
    bodyClass: meta(h, /<body class="([^"]*)"/),
    // page-title banner sits between </header> and <main> in the theme
    html: clean(h.slice(h.indexOf("</header>") + 9, h.indexOf("<main")) + innerOf(h, '<main id="main"', "</main>")),
  };
}

// Shared chrome from the homepage. Footer credit is appended to the copyright line.
const footer = clean(innerOf(home, '<footer id="footer"', "</footer>")).replace(
  /(<div class="copyright-footer">[\s\S]*?)(<\/div>)/,
  `$1<br><span class="nad-credit"><a href="https://nadtech.app/">Design &amp; development by NAD</a> · <a href="https://maps.app.goo.gl/nGjwQy53cUoebNkU9">Google Maps</a></span>$2`,
);
assert.ok(footer.includes("Design &amp; development by"));
const site = {
  contact: NAD,
  header: clean(innerOf(home, '<header id="header"', "</header>")).replace(/ (current-menu-item|current_page_item|active)\b/g, ""),
  footer,
  mobileMenu: clean(between(home, '<div id="main-menu"', "</ul> </div> </div>")),
};

// CSS: head <style> blocks + global styles after the footer, plus theme stylesheets with their fonts.
const pub = "public/site";
await mkdir(path.join(pub, "assets"), { recursive: true });
const inline = [...home.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
  .map((m) => m[1])
  .filter((s) => !/#(gap|text|image|col|row|section|slider|banner)[-_]\d/.test(s)) // per-element styles stay in page HTML
  .join("\n");
const sheets = [...home.matchAll(/<link rel='stylesheet'[^>]+href='([^']+)'/g)].map((m) => m[1]).filter((u) => u.startsWith("/wp-"));
const cssParts = [];
for (const href of sheets) cssParts.push(await localizeCss(await (await fetch(ORIGIN + href)).text(), ORIGIN + href));
cssParts.push(await localizeCss(inline, ORIGIN + "/"));
await writeFile(path.join(pub, "site.css"), cssParts.join("\n"));

async function localizeCss(css, base) {
  const urls = new Set([...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => m[1]).filter((u) => !u.startsWith("data:")));
  for (const u of urls) {
    const abs = new URL(u, base);
    if (abs.origin !== ORIGIN) continue;
    const local = `/site/assets/${path.basename(abs.pathname)}`;
    const res = await fetch(abs.href.split("#")[0]);
    if (res.ok) await writeFile(path.join("public", local), Buffer.from(await res.arrayBuffer()));
    else console.warn("skip", res.status, abs.href);
    css = css.split(u).join(local + (u.includes("#") ? "#" + u.split("#")[1] : ""));
  }
  return css;
}

await mkdir("src/data", { recursive: true });
await writeFile("src/data/site.json", JSON.stringify(site, null, 1));
await writeFile("src/data/pages.json", JSON.stringify(pages, null, 1));
console.log(Object.keys(pages).length, "pages");

// Theme CSS images -> WebP q80 too.
const sharp = (await import("sharp")).default;
const { rm } = await import("node:fs/promises");
const assetsDir = path.join(pub, "assets");
let css = await readFile(path.join(pub, "site.css"), "utf8");
for (const f of (await readdir(assetsDir)).filter((f) => /\.(png|jpe?g|gif)$/i.test(f))) {
  const webp = f.replace(/\.[^.]+$/, ".webp");
  await sharp(path.join(assetsDir, f)).webp({ quality: 80 }).toFile(path.join(assetsDir, webp));
  await rm(path.join(assetsDir, f));
  css = css.split(f).join(webp);
}
await writeFile(path.join(pub, "site.css"), css);
