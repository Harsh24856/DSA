// Renders the metallic logo: the mark in lib/logo.json (a D that loops back to a node) through Paper's LiquidMetal shader.
//   node tools/logo_render.mjs
// Writes public/logo/: mark.svg (the shape, used as the live shader's mask), mark.webp (neutral chrome, tinted by the
// theme in components/Logo.tsx) and the icon tiles. Needs a GPU-capable Chrome for the shader.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const L = JSON.parse(fs.readFileSync("lib/logo.json", "utf8")), OUT = "public/logo";
fs.mkdirSync(OUT, { recursive: true });
const { cx, cy, r } = L.node;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 64 64"><path d="${L.d}"/><circle cx="${cx}" cy="${cy}" r="${r}"/></svg>`;
fs.writeFileSync(`${OUT}/mark.svg`, svg + "\n");

const html = `<!doctype html><script type="importmap">{"imports":{"@paper-design/shaders":"/node_modules/@paper-design/shaders/dist/index.js"}}</script><body><script type="module">
import * as P from "@paper-design/shaders";
const L = ${JSON.stringify(L)}, SIZE = 1024;
const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
const mask = await load(URL.createObjectURL((await P.toProcessedLiquidMetal("data:image/svg+xml," + encodeURIComponent(${JSON.stringify(svg)}))).pngBlob));
const box = document.createElement("div"); box.style.cssText = "width:" + SIZE + "px;height:" + SIZE + "px"; document.body.append(box);
const m = L.metal;
new P.ShaderMount(box, P.liquidMetalFragmentShader, { u_image: mask, u_colorBack: [0, 0, 0, 0], u_colorTint: [1, 1, 1, 1], u_repetition: m.repetition, u_softness: m.softness, u_shiftRed: m.shiftRed, u_shiftBlue: m.shiftBlue, u_distortion: m.distortion, u_contour: m.contour, u_angle: m.angle, u_isImage: true, u_shape: 0, u_fit: 1, u_scale: 1, u_rotation: 0, u_originX: 0.5, u_originY: 0.5, u_offsetX: 0, u_offsetY: 0, u_worldWidth: 0, u_worldHeight: 0 }, { preserveDrawingBuffer: true }, 0, m.frame);
await new Promise((r) => setTimeout(r, 400));
const raw = await load(box.querySelector("canvas").toDataURL());
const canvas = (n) => { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; return [c, g]; };
const disc = (g, k, op, color) => { g.globalCompositeOperation = op; g.fillStyle = color; g.beginPath(); g.arc(L.node.cx * k, L.node.cy * k, L.node.r * k, 0, 7); g.fill(); g.globalCompositeOperation = "source-over"; };
// the node is lifted before tinting, so it still reads as a lit bead at 16px
const [metal, mg] = canvas(SIZE); mg.drawImage(raw, 0, 0, SIZE, SIZE); disc(mg, SIZE / 64, "screen", "#808080");
const out = {};
{ const [c, g] = canvas(512); g.drawImage(metal, 0, 0, 512, 512); out["mark.webp"] = c.toDataURL("image/webp", 0.92); }
// icon tiles: chrome D and lime node on black; pad is the mark's share of the tile, radius 0 where the system rounds it
for (const [name, n, share, radius] of [["icon-32.png", 32, 0.96, 0.22], ["icon-192.png", 192, 0.8, 0.22], ["icon-512.png", 512, 0.8, 0.22], ["icon-maskable.png", 512, 0.6, 0], ["apple-touch-icon.png", 180, 0.76, 0]]) {
  const [t, tg] = canvas(1024), s = 1024 * share, k = s / 64;
  tg.drawImage(metal, 0, 0, s, s); disc(tg, k, "multiply", "#C6F135");
  const [c, g] = canvas(1024);
  g.fillStyle = "#0A0A0A"; g.beginPath(); g.roundRect(0, 0, 1024, 1024, 1024 * radius); g.fill();
  g.drawImage(t, (1024 - s) / 2 + 0.03 * s, (1024 - s) / 2);
  let src = c; for (let w = 512; w > n * 1.5; w /= 2) { const [h, hg] = canvas(w); hg.drawImage(src, 0, 0, w, w); src = h; }   // halve in steps so small icons stay sharp
  const [f, fg] = canvas(n); fg.drawImage(src, 0, 0, n, n); out[name] = f.toDataURL();
}
window.OUT = out;
</script>`;

const b = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu"] });
const p = await b.newPage();
p.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; });
await p.route("http://logo.local/**", (route) => {
  const u = new URL(route.request().url());
  return u.pathname === "/" ? route.fulfill({ contentType: "text/html", body: html }) : route.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(process.cwd(), u.pathname)) });
});
await p.goto("http://logo.local/");
const out = await (await p.waitForFunction(() => window.OUT, null, { timeout: 40000 })).jsonValue();
for (const [name, url] of Object.entries(out)) { fs.writeFileSync(`${OUT}/${name}`, Buffer.from(url.split(",")[1], "base64")); console.log(name, fs.statSync(`${OUT}/${name}`).size); }
await b.close();
