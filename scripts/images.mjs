// Turns the Blender renders into the WebP files the site serves (the farm film is scripts/film.mjs).
//   node scripts/images.mjs
// Source: assets/3d/out/renders (not in git; rebuild with assets/3d/README.md).
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const renders = join(root, "assets", "3d", "out", "renders");
const out = join(root, "public", "images");

const slugs = ["atok", "apo", "kulaman", "amadeo", "lipa"];
const kinds = ["arabica", "robusta", "excelsa", "liberica"];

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

/**
 * The renders keep a soft floor shadow that runs to the edge of the frame. On a colour
 * field that edge would show as a faint box, so the alpha fades out toward the sides
 * and the bottom. `side` and `bottom` are the share of the frame the fade takes.
 */
async function feather(src, { side, bottom, top = 0 }) {
  const { width: w, height: h } = await sharp(src).metadata();
  const stops = (a, b) =>
    `<stop offset="0" stop-opacity="0"/><stop offset="${a}" stop-opacity="1"/><stop offset="${1 - b}" stop-opacity="1"/><stop offset="1" stop-opacity="0"/>`;
  const mask = (id, x2, y2, a, b) =>
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}" stop-color="#fff">${stops(a, b)}</linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id})"/></svg>`,
    );
  const across = await sharp(src).composite([{ input: mask("h", 1, 0, side, side), blend: "dest-in" }]).png().toBuffer();
  const down = await sharp(across).composite([{ input: mask("v", 0, 1, Math.max(top, 0.001), bottom), blend: "dest-in" }]).png().toBuffer();
  return sharp(down);
}

const bag = { side: 0.15, bottom: 0.065 };

for (const slug of slugs) {
  const src = join(renders, "hero", `${slug}.png`);
  await make(src, join(out, "bags", `${slug}.webp`), async (s) => (await feather(s, bag)).webp({ quality: 88, alphaQuality: 92, effort: 5 }));
  await make(src, join(out, "bags", `${slug}-sm.webp`), async (s) => (await feather(s, bag)).resize(500).webp({ quality: 84, alphaQuality: 90, effort: 5 }));

  // the same bag almost straight on, for narrow screens
  await make(join(renders, "phone", `${slug}.png`), join(out, "bags", `${slug}-phone.webp`), async (s) =>
    (await feather(s, { side: 0.12, bottom: 0.065 })).webp({ quality: 86, alphaQuality: 92, effort: 5 }),
  );

  // turn frames: the sharper set when it has been rendered, else the first one
  const sharp720 = join(root, "assets", "3d", "out", "renders-hi", "spin", slug);
  const spin = existsSync(sharp720) && readdirSync(sharp720).length >= 24 ? sharp720 : join(renders, "spin", slug);
  if (existsSync(spin)) {
    for (const file of readdirSync(spin).filter((f) => f.endsWith(".png"))) {
      await make(join(spin, file), join(out, "spin", slug, file.replace(".png", ".webp")), async (s) => (await feather(s, bag)).webp({ quality: 80, alphaQuality: 88, effort: 5 }));
    }
  }
}

for (const kind of kinds) {
  await make(join(renders, "species", `${kind}.png`), join(out, "beans", `${kind}.webp`), async (s) =>
    (await feather(s, { side: 0.08, bottom: 0.06, top: 0.06 })).webp({ quality: 86, alphaQuality: 92, effort: 5 }),
  );
}
await make(join(renders, "bed.png"), join(out, "beans", "bed.webp"), async (s) => sharp(s).webp({ quality: 80, effort: 5 }));
await make(join(renders, "row.png"), join(out, "row.webp"), async (s) => (await feather(s, { side: 0.05, bottom: 0.08 })).webp({ quality: 86, alphaQuality: 92, effort: 5 }));

// the specimen plate: one bean of each species turning, every frame at the same true scale
for (const kind of kinds) {
  const dir = join(renders, "specimen", kind);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".png"))) {
    await make(join(dir, file), join(out, "specimen", kind, file.replace(".png", ".webp")), async (s) => sharp(s).webp({ quality: 82, alphaQuality: 90, effort: 5 }));
  }
}

// the sharing picture: the row of five on carmine
const row = join(out, "row.webp");
if (existsSync(row)) {
  const strip = await sharp(row).resize(1130).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#9c1220" } })
    .composite([{ input: strip, gravity: "center" }])
    .jpeg({ quality: 86 })
    .toFile(join(root, "public", "og.jpg"));
  made += 1;
}

console.log(`${made} images written to public`);
