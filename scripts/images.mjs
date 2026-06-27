// Turns the Blender renders into the WebP files the site serves.
//   node scripts/images.mjs
// Source: assets/3d/out/renders (not in git; rebuild with assets/3d/README.md).
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const renders = join(root, "assets", "3d", "out", "renders");
const out = join(root, "public", "images");

const slugs = ["atok", "apo", "kulaman", "amadeo", "lipa"];

let made = 0;
async function make(src, dest, edit) {
  if (!existsSync(src)) {
    console.log("missing", src.replace(root, "."));
    return;
  }
  mkdirSync(dirname(dest), { recursive: true });
  const image = await edit(src);
  await image.toFile(dest);
  made += 1;
}

for (const slug of slugs) {
  const src = join(renders, "hero", `${slug}.png`);
  await make(src, join(out, "bags", `${slug}.webp`), async (s) => sharp(s).webp({ quality: 88, alphaQuality: 92, effort: 5 }));
  await make(src, join(out, "bags", `${slug}-sm.webp`), async (s) => sharp(s).resize(500).webp({ quality: 84, alphaQuality: 90, effort: 5 }));
}


console.log(`${made} images written to public`);
