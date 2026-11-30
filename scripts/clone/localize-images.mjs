// Usage: node scripts/clone/localize-images.mjs <data-dir> [public-subdir=images]
// Finds every remote image URL inside the JSON files of <data-dir>, downloads it,
// converts it to WebP (quality 80) under public/<subdir>/ and rewrites the JSON to the local path.
import { readdir, readFile, writeFile, mkdir, access } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [dataDir, sub = "images"] = process.argv.slice(2);
if (!dataDir) throw new Error("usage: localize-images.mjs <data-dir> [public-subdir]");
const outDir = path.join("public", sub);
await mkdir(outDir, { recursive: true });

const IMG = /https?:\/\/[^"'\s)<>\\]+?\.(?:jpe?g|png|gif|webp|avif|bmp|tiff?)(?:\?[^"'\s)<>\\]*)?(?=["'\s)<>\\])/gi;
const files = (await readdir(dataDir)).filter((f) => f.endsWith(".json"));
const urls = new Set();
for (const f of files) for (const u of (await readFile(path.join(dataDir, f), "utf8")).match(IMG) ?? []) urls.add(u);

const map = new Map();
const used = new Set();
for (const url of urls) {
  let base = path.basename(new URL(url).pathname).replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]/gi, "-").toLowerCase();
  while (used.has(base)) base += "-1";
  used.add(base);
  const dest = path.join(outDir, `${base}.webp`);
  const local = `/${sub}/${base}.webp`;
  try {
    await access(dest);
  } catch {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) { console.warn("skip", res.status, url); continue; }
    await sharp(Buffer.from(await res.arrayBuffer()), { animated: true }).webp({ quality: 80 }).toFile(dest);
  }
  map.set(url, local);
  console.log(local);
}

for (const f of files) {
  const p = path.join(dataDir, f);
  const src = await readFile(p, "utf8");
  const out = src.replace(IMG, (u) => map.get(u) ?? u);
  if (out !== src) await writeFile(p, out);
}
console.log(`${map.size}/${urls.size} images -> ${outDir}`);
