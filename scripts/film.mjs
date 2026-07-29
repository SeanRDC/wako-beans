// The farm film for the home page: grow, pick, dry and roast in one take that the scroll plays.
//   node scripts/film.mjs
//
// Each shot is cut from its source (fetched once into assets/found/film, which git ignores),
// cropped clear of the source's logos, graded to one look, and joined with short dissolves.
// It writes public/video/process.mp4, a poster for each chapter, and src/content/film.json with
// the time each chapter starts, so the page can put up the right verb at the right moment.
//
// The film is encoded with a keyframe every few frames: the page seeks it on every scroll
// step, and a seek can only land quickly on a keyframe.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CACHE = join(ROOT, "assets/found/film");
const OUT = join(ROOT, "public/video");
const UA = "wako-beans-film/1.0";

// "The bean that could save coffee from climate change", Context, CC BY-SA 4.0, Wikimedia Commons
const DOC = "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/dc/The_bean_that_could_save_coffee_from_climate_change.webm/The_bean_that_could_save_coffee_from_climate_change.webm.1080p.vp9.webm";
// "Kaffe - Ystad-2024", Jonn Leffmann, CC BY 3.0, Wikimedia Commons
const ROASTER = join(ROOT, "assets/found/kaffe-ystad-2024.webm");

const shots = [
  { id: "grow-aerial", chapter: "Grow", src: DOC, from: 383.0, to: 386.0, logo: true },
  { id: "grow-rows", chapter: "Grow", src: DOC, from: 65.6, to: 67.6, logo: true },
  { id: "grow-flower", chapter: "Grow", src: DOC, from: 322.12, to: 323.6, logo: true },
  { id: "grow-green", chapter: "Grow", src: DOC, from: 394.2, to: 396.6, logo: true },
  { id: "pick-ripe", chapter: "Pick", src: DOC, from: 399.68, to: 401.4, logo: true },
  { id: "pick-hand", chapter: "Pick", src: DOC, from: 403.0, to: 406.0, logo: true },
  { id: "pick-palm", chapter: "Pick", src: DOC, from: 144.52, to: 146.8, logo: true },
  { id: "dry-beds", chapter: "Dry", src: DOC, from: 43.56, to: 45.0, logo: true },
  { id: "dry-turn", chapter: "Dry", src: DOC, from: 55.0, to: 58.0, logo: true },
  { id: "dry-husks", chapter: "Dry", src: DOC, from: 406.5, to: 408.66, logo: true },
  { id: "roast-tray", chapter: "Roast", src: ROASTER, from: 0.4, to: 7.4, logo: false },
];

const FADE = 0.3;
const W = 1280, H = 720, FPS = 24;

const run = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(CACHE, { recursive: true });
mkdirSync(OUT, { recursive: true });

// 1. cut each shot from its source once
for (const s of shots) {
  s.file = join(CACHE, `${s.id}.mp4`);
  if (existsSync(s.file)) continue;
  console.log("cut", s.id);
  const remote = s.src.startsWith("http");
  run([...(remote ? ["-user_agent", UA] : []), "-ss", String(s.from), "-i", s.src, "-t", (s.to - s.from).toFixed(3), "-an", "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p", s.file]);
  if (remote) await sleep(4000); // Wikimedia limits how fast one client may ask
}

// 2. one look for every shot: clear of logos, one size, one frame rate, one grade
const prep = shots.map((s, i) => {
  const crop = s.logo ? "crop=iw*0.86:ih*0.86:iw*0.07:ih*0.14," : "";
  return `[${i}:v]${crop}scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},eq=saturation=0.9:contrast=1.04,setsar=1,format=yuv420p[v${i}]`;
});

// 3. dissolves: each one starts FADE before the end of everything so far
const lengths = shots.map((s) => s.to - s.from);
let chain = "[v0]";
let total = lengths[0];
const starts = [0];
const links = [];
for (let i = 1; i < shots.length; i++) {
  const offset = total - FADE;
  starts.push(offset);
  const label = i === shots.length - 1 ? "[out]" : `[x${i}]`;
  links.push(`${chain}[v${i}]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(3)}${label}`);
  chain = label;
  total = offset + lengths[i];
}

const film = join(OUT, "process.mp4");
run([
  ...shots.flatMap((s) => ["-i", s.file]),
  "-filter_complex", [...prep, ...links].join(";"),
  "-map", "[out]", "-an",
  "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-pix_fmt", "yuv420p",
  "-g", "6", "-keyint_min", "6", "-sc_threshold", "0", "-movflags", "+faststart",
  film,
]);

// a lighter copy for phones, same keyframes
run(["-i", film, "-vf", "scale=854:480", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p",
  "-g", "6", "-keyint_min", "6", "-sc_threshold", "0", "-movflags", "+faststart", join(OUT, "process-sm.mp4")]);

// 4. when each chapter starts, and a poster from the middle of each
const chapters = [];
for (const name of ["Grow", "Pick", "Dry", "Roast"]) {
  const first = shots.findIndex((s) => s.chapter === name);
  const last = shots.findLastIndex((s) => s.chapter === name);
  const start = first === 0 ? 0 : starts[first] + FADE / 2;
  const end = last === shots.length - 1 ? total : starts[last + 1] + FADE / 2;
  chapters.push({ verb: name, start: +start.toFixed(3), end: +end.toFixed(3) });
}
const poster = join(ROOT, "public/images/found/process.webp");
run(["-ss", "1.0", "-i", film, "-frames:v", "1", "-c:v", "libwebp", "-quality", "78", poster]);

writeFileSync(join(ROOT, "src/content/film.json"), JSON.stringify({ src: "/video/process.mp4", small: "/video/process-sm.mp4", poster: "/images/found/process.webp", duration: +total.toFixed(3), chapters }, null, 2) + "\n");
console.log(`process.mp4: ${total.toFixed(2)} s`, chapters);
