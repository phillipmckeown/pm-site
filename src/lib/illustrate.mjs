// pm_ds illustration generator. Pure function: same options, same SVG.
// Used at build time by src/pages/covers/ and from the terminal by scripts/illustrate.mjs.
// Colors mirror the light values in public/ds/pm/tokens.css. Update both together.

export const COLORS = {
  paper: "#ebe5d8",
  ink: "#22201c",
  signal: "#d9541e",
  blueprint: "#2b518f",
  moss: "#4d6a2e",
  bloom: "#b8235a",
};
export const TYPES = ["work", "passions", "side", "hero"];
export const SUBJECTS = ["collage", "bike"];

/**
 * @param {{ type: "work" | "passions" | "side" | "hero", seed: number, subject?: "collage" | "bike", density?: number }} opts
 * @returns {string} SVG markup, 1600 x 1000 (16:10). "hero" is 2400 x 880 with a transparent ground.
 */
export function illustrate({ type, seed, subject = "collage", density = 1, lines = 0.75, mark = null }) {
  if (!TYPES.includes(type)) throw new Error(`illustrate: unknown type "${type}"`);
  density = Math.min(2, Math.max(0.5, Number(density) || 1));
  seed = Math.abs(Math.trunc(Number(seed) || 0));
  const C = COLORS;
  const W = type === "hero" ? 2400 : 1600, H = type === "hero" ? 880 : 1000;

  // ---------- seeded random ----------
  function mulberry32(a) {
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = mulberry32(seed);
  const r = (a, b) => a + (b - a) * rand();
  const ri = (a, b) => Math.floor(r(a, b + 1));
  const pick = (xs) => xs[Math.floor(rand() * xs.length)];
  const f = (n) => Math.round(n * 10) / 10;
  const pts = (p) => p.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");

  // ---------- shared defs ----------
  const defs = (extra = "") => `<defs>
  <!-- Printed ink. Feature sizes stay well above a pixel so the texture holds at any scale.
       Edges: slight drag. Ink coverage stays solid; the only breaks are
       sparse clumped voids where the ink skipped, plus a few pinholes. -->
  <filter id="ink" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="${seed % 97}" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" result="rough"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="4" seed="${(seed + 7) % 97}" result="spots"/>
    <feColorMatrix in="spots" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -18 0 0 0 13.6" result="voids"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="2" seed="${(seed + 23) % 97}" result="patch"/>
    <feColorMatrix in="patch" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -1.6" result="keep"/>
    <feComposite in="voids" in2="keep" operator="arithmetic" k2="1" k3="1" result="voidsP"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="${(seed + 15) % 97}" result="pins"/>
    <feColorMatrix in="pins" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -14 0 0 0 10.9" result="pinholes"/>
    <feComposite in="voidsP" in2="pinholes" operator="arithmetic" k1="1" result="mask"/>
    <feComposite in="rough" in2="mask" operator="in"/>
  </filter>
  <!-- Gradient fields: the same ink texture, without the edge drag. -->
  <filter id="coarse" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="4" seed="${(seed + 9) % 97}" result="spots"/>
    <feColorMatrix in="spots" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -18 0 0 0 13.6" result="voids"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="2" seed="${(seed + 23) % 97}" result="patch"/>
    <feColorMatrix in="patch" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -1.6" result="keep"/>
    <feComposite in="voids" in2="keep" operator="arithmetic" k2="1" k3="1" result="voidsP"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="${(seed + 17) % 97}" result="pins"/>
    <feColorMatrix in="pins" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -14 0 0 0 10.9" result="pinholes"/>
    <feComposite in="voidsP" in2="pinholes" operator="arithmetic" k1="1" result="mask"/>
    <feComposite in="SourceGraphic" in2="mask" operator="in"/>
  </filter>
  <!-- Paper: broad, faint mottling plus a little fiber. No pixel noise. -->
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="3" seed="${(seed + 11) % 97}" result="mottle"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.01 0.3" numOctaves="2" seed="${(seed + 13) % 97}" result="fiber"/>
    <feComposite in="mottle" in2="fiber" operator="arithmetic" k2="0.88" k3="0.12"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  ${extra}
  </defs>`;


  // ---------- line work ----------
  // After a composition is laid out, most inked shapes become outlines at varied
  // stroke widths; circles sometimes become concentric rings; a few stay solid.
  // Gradient bands become horizontal rules that thicken toward the bottom.
  // `lines` (0 to 1) is how much of the art turns to line. A separate random
  // stream keeps every seed's layout the same whatever this does.
  const lrand = mulberry32(seed * 31 + 7919);
  const lr = (a, b) => a + (b - a) * lrand();
  const lineAmt = Math.min(1, Math.max(0, Number(lines)));
  const attr = (el, name) => { const m = el.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? m[1] : null; };
  const setFill = (el, fill) => el.replace(/\sfill="[^"]*"/, ` fill="${fill}"`);
  const outline = (el, paint, w) =>
    setFill(el, "none").replace(/\/>$/, ` stroke="${paint}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round"/>`);
  function lineShape(el) {
    const paint = attr(el, "fill");
    if (!paint || paint === "none") return el;
    const isInk = paint === C.ink;
    const solidOdds = (isInk ? 0.55 : 0.2) + (1 - lineAmt) * 0.6;
    if (lrand() < solidOdds) return el;
    const isCircle = el.startsWith("<circle");
    const rad = isCircle ? parseFloat(attr(el, "r")) : 0;
    if (isCircle && rad > 60 && lrand() < 0.45) {
      // concentric rings, heavy outside to light inside, or the reverse
      const n = Math.max(3, Math.round(lr(4, 9) * Math.min(1, rad / 150)));
      const gap = rad / (n + 0.5), heavyOut = lrand() < 0.6, wMax = Math.min(gap * 0.8, lr(8, 18));
      const cx = attr(el, "cx"), cy = attr(el, "cy"), extra = el.includes("mix-blend-mode") ? ' style="mix-blend-mode:multiply"' : "";
      return `<g${extra}>` + Array.from({ length: n }, (_, k) => {
        const t = n === 1 ? 0 : k / (n - 1);
        const w = 1.5 + (wMax - 1.5) * (heavyOut ? 1 - t : t);
        return `<circle cx="${cx}" cy="${cy}" r="${f(rad - w / 2 - k * gap)}" fill="none" stroke="${paint}" stroke-width="${f(w)}"/>`;
      }).join("") + "</g>";
    }
    return outline(el, paint, pickWidth());
  }
  function pickWidth() {
    const u = lrand();
    return u < 0.3 ? lr(3.5, 5.5) : u < 0.72 ? lr(7, 12) : lr(14, 24);
  }
  function bandRules(d, extraAttrs) {
    // Horizontal rules clipped to the band shape. Gradient runs across in user space.
    const id = `bandclip${Math.floor(lrand() * 1e6)}`;
    const ys = d.match(/-?\d+(\.\d+)?/g).map(Number).filter((_, i) => i % 2 === 1);
    const top = Math.min(...ys), gap = lr(11, 16), out = [];
    for (let y = top + gap / 2, k = 0; y < H + gap; y += gap, k++) {
      const t = (y - top) / (H - top);
      out.push(`<line x1="0" y1="${f(y)}" x2="${W}" y2="${f(y)}" stroke-width="${f(1.2 + t * gap * 0.75 + lr(-0.6, 0.6))}"/>`);
    }
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>
    <g clip-path="url(#${id})"${extraAttrs}><g filter="url(#coarse)" stroke="url(#bandU)">${out.join("")}</g></g>`;
  }
  const lineify = (body) =>
    lineAmt === 0 ? body : body
      .replace(/<g filter="url\(#ink\)">([\s\S]*?)<\/g>/g, (_, inner) =>
        `<g filter="url(#ink)">${inner.split("\n").map((l) => l.trim()).filter(Boolean).map(lineShape).join("\n")}</g>`)
      .replace(/<path d="([^"]+)" fill="url\(#band\)" filter="url\(#coarse\)"([^/]*)\/>/g, (_, d, rest) => bandRules(d, rest));
  const bandU = `<linearGradient id="bandU" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">
    <stop offset="0" stop-color="${C.blueprint}"/><stop offset="0.6" stop-color="${C.blueprint}"/><stop offset="1" stop-color="${C.bloom}"/></linearGradient>`;


  // ---------- brand mark ----------
  // `mark` = { svg: "<svg…>", style: "stamp" | "line" | "color", color: "ink" | "signal" | … }.
  // The composition hands over one slot (markSlot) and leaves that spot open.
  // stamp: one palette color with a light ink texture. line: outlined at a medium
  // weight. color: the mark's own colors, untextured, on a paper plate.
  let markSlot = null;
  const prepMark = (text) => {
    const vb = (text.match(/viewBox="([^"]+)"/) || [])[1];
    if (!vb) throw new Error("illustrate: the mark SVG needs a viewBox");
    const [vx, vy, vw, vh] = vb.trim().split(/[\s,]+/).map(Number);
    const classFill = {};
    for (const [, cls, body] of text.matchAll(/\.([\w-]+)\s*\{([^}]*)\}/g)) {
      const m = body.match(/fill:\s*([^;\s]+)/); if (m) classFill[cls] = m[1];
    }
    let inner = text.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")
      .replace(/<defs>[\s\S]*?<\/defs>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<title>[\s\S]*?<\/title>/g, "")
      .replace(/\s(id|data-name)="[^"]*"/g, "");
    const colored = inner.replace(/\sclass="([^"]*)"/g, (_, c) => (classFill[c] ? ` fill="${classFill[c]}"` : ""));
    const plain = inner.replace(/\sclass="[^"]*"/g, "").replace(/\sfill="[^"]*"/g, "").replace(/\sstroke="[^"]*"/g, "");
    return { vx, vy, vw, vh, colored, plain };
  };
  function markSvg() {
    if (!mark || !mark.svg || !markSlot) return "";
    const m = prepMark(mark.svg);
    const { cx, cy, w, h } = markSlot;
    const sc = Math.min(w / m.vw, h / m.vh), mw = m.vw * sc, mh = m.vh * sc;
    const tx = cx - mw / 2 - m.vx * sc, ty = cy - mh / 2 - m.vy * sc;
    const t = `translate(${f(tx)} ${f(ty)}) scale(${f3m(sc)})`;
    const paint = C[mark.color] ?? C.ink, pad = Math.max(mw, mh) * 0.12;
    const plate = (stroke) => `<rect x="${f(cx - mw / 2 - pad)}" y="${f(cy - mh / 2 - pad)}" width="${f(mw + pad * 2)}" height="${f(mh + pad * 2)}" fill="${C.paper}"${stroke ? ` stroke="${C.ink}" stroke-width="3"` : ""}/>`;
    if (mark.style === "color") return `<g class="mark">${plate(true)}<g transform="${t}">${m.colored}</g></g>`;
    // Clear the art under the mark by its own outline, grown a little, not a box.
    const sw = 5.5;
    const halo = mark.style === "line"
      ? `<g filter="url(#markhalo)"><g transform="${t}" fill="none" stroke="${C.paper}" stroke-width="${f3m(sw / sc)}" stroke-linejoin="round">${m.plain}</g></g>`
      : `<g filter="url(#markhalo)"><g transform="${t}" fill="${C.paper}">${m.plain}</g></g>`;
    if (mark.style === "line")
      return `<g class="mark">${halo}<g filter="url(#inkmark)"><g transform="${t}" fill="none" stroke="${paint}" stroke-width="${f3m(sw / sc)}" stroke-linejoin="round">${m.plain}</g></g></g>`;
    return `<g class="mark">${halo}<g filter="url(#inkmark)"><g transform="${t}" fill="${paint}">${m.plain}</g></g></g>`;
  }
  const f3m = (n) => Math.round(n * 10000) / 10000;
  const markDefs = `<filter id="inkmark" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="${(seed + 29) % 97}" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="2" xChannelSelector="R" yChannelSelector="G" result="rough"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="3" seed="${(seed + 31) % 97}" result="spots"/>
    <feColorMatrix in="spots" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -18 0 0 0 14.4" result="voids"/>
    <feComposite in="rough" in2="voids" operator="in"/>
  </filter>
  <filter id="markhalo" x="-15%" y="-15%" width="130%" height="130%"><feMorphology operator="dilate" radius="16"/></filter>`;
  const frame = (rawBody, extra, title, ground = true, body = lineify(rawBody)) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}">
  ${defs(extra + bandU + (mark ? markDefs : ""))}
  ${ground ? `<rect width="${W}" height="${H}" fill="${C.paper}"/>` : ""}
  ${body}
  ${markSvg()}
  ${ground ? `<rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.08" style="mix-blend-mode:multiply"/>` : ""}
  </svg>
  `;

  // ---------- work: line bundle over a grain gradient ----------
  function work() {
    const extra = `<linearGradient id="band" x1="0" y1="0" x2="1" y2="${f(r(0.1, 0.5))}">
    <stop offset="0" stop-color="${C.blueprint}"/><stop offset="${f(r(0.5, 0.75))}" stop-color="${C.blueprint}" stop-opacity="0.85"/><stop offset="1" stop-color="${C.bloom}"/></linearGradient>`;
    const b = [];
    const base = r(560, 660), p1 = r(0, 6.28), p2 = r(0, 6.28);
    const top = [];
    for (let x = 0; x <= W; x += 20) top.push([x, base + 90 * Math.sin(x / 260 + p1) + 40 * Math.sin(x / 110 + p2)]);
    b.push(`<path d="M 0 ${H} L ${top.map(([x, y]) => `${x} ${f(y)}`).join(" L ")} L ${W} ${H} Z" fill="url(#band)" filter="url(#coarse)"/>`);
    const n = Math.round(46 * density);
    const freq = r(4.2, 6.2), twist = r(1.0, 2.2), mid = r(400, 480), amp0 = r(120, 170);
    const lines = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), p = [];
      for (let x = -20; x <= W + 20; x += 10) {
        const u = x / W;
        const amp = amp0 * (0.35 + 0.65 * Math.sin(Math.PI * u));
        p.push([x, mid + (t - 0.5) * 240 * (0.4 + u) + amp * Math.sin(u * freq + t * twist)]);
      }
      lines.push(p);
      b.push(`<polyline points="${pts(p)}" fill="none" stroke="${C.ink}" stroke-width="1.1" opacity="${f(0.35 + 0.5 * t)}"/>`);
    }
    const strand = lines[Math.floor(n * 0.65)];
    for (let k = 0; k < 4; k++) {
      const [x, y] = strand[Math.floor((0.1 + 0.22 * k + r(-0.04, 0.04)) * strand.length)];
      b.push(`<circle cx="${f(x)}" cy="${f(y)}" r="11" fill="${C.signal}"/>`);
    }
    const ax = r(1150, 1420), ay = r(150, 260), ar = r(55, 80);
    if (mark) markSlot = { cx: Math.min(ax, 1330), cy: ay + 20, w: 380, h: 230 };
    else b.push(`<g filter="url(#ink)"><circle cx="${f(ax)}" cy="${f(ay)}" r="${f(ar)}" fill="${C.ink}"/></g>`);
    return frame(b.join("\n"), extra, "Ordered lines over a gradient field");
  }

  // ---------- passions: contours + trail ----------
  function contours(field, cols, rows, cell, level) {
    // Marching squares; returns one path string of segments for this level.
    let d = "";
    const v = (i, j) => field[j * cols + i];
    const lerp = (a, b, va, vb) => a + ((level - va) / (vb - va)) * (b - a);
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), e = v(i, j + 1);
        const idx = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (e > level ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const x = i * cell, y = j * cell;
        const T = [lerp(x, x + cell, a, b), y], R = [x + cell, lerp(y, y + cell, b, c)];
        const B = [lerp(x, x + cell, e, c), y + cell], L = [x, lerp(y, y + cell, a, e)];
        const segs = {
          1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[T, R]], 5: [[L, T], [B, R]], 6: [[T, B]], 7: [[L, T]],
          8: [[L, T]], 9: [[T, B]], 10: [[L, B], [T, R]], 11: [[T, R]], 12: [[L, R]], 13: [[B, R]], 14: [[L, B]],
        }[idx];
        for (const [p, q] of segs) d += `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`;
      }
    }
    return d;
  }

  function passions() {
    const cell = 8, cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
    const bumps = Array.from({ length: 9 }, () => ({
      x: r(-100, W + 100), y: r(-100, H + 100), s: r(160, 380), a: r(-1, 1.4), k: r(0.6, 1.4),
    }));
    const field = new Float64Array(cols * rows);
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cell, y = j * cell;
      let z = 0;
      for (const g of bumps) z += g.a * Math.exp(-(((x - g.x) ** 2) / (2 * g.s ** 2) * g.k + ((y - g.y) ** 2) / (2 * g.s ** 2)));
      field[j * cols + i] = z; lo = Math.min(lo, z); hi = Math.max(hi, z);
    }
    const b = [];
    const bx = r(100, 300), by = r(90, 200);
    const mossW = r(420, 600), mossH = r(400, 560), sx0 = r(1100, 1400), sy0 = r(220, 380), sr0 = r(110, 160);
    if (mark) markSlot = { cx: Math.min(sx0, 1300), cy: sy0, w: 400, h: 250 };
    b.push(`<g filter="url(#ink)"><rect x="${f(bx)}" y="${f(by)}" width="${f(mossW)}" height="${f(mossH)}" fill="${C.moss}" opacity="0.9"/>
  ${mark ? "" : `<circle cx="${f(sx0)}" cy="${f(sy0)}" r="${f(sr0)}" fill="${C.signal}"/>`}</g>`);
    const nLevels = Math.round(32 * density);
    for (let i = 1; i < nLevels; i++) {
      const level = lo + ((hi - lo) * i) / nLevels;
      const w = i % 5 === 0 ? 2.4 : 1.2;
      b.push(`<path d="${contours(field, cols, rows, cell, level)}" fill="none" stroke="${C.ink}" stroke-width="${w}" stroke-linecap="round" opacity="0.85"/>`);
    }
    const sx = 120, sy = r(780, 900), ex = r(1420, 1520), ey = r(250, 400);
    b.push(`<path d="M ${sx} ${f(sy)} C ${f(r(350, 450))} ${f(r(650, 780))}, ${f(r(480, 560))} ${f(r(480, 600))}, ${f(r(700, 800))} ${f(r(520, 640))} S ${f(r(1000, 1150))} ${f(r(700, 840))}, ${f(r(1250, 1330))} ${f(r(540, 640))} S ${f(ex - 60)} ${f(ey + 60)}, ${f(ex)} ${f(ey)}" fill="none" stroke="${C.bloom}" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/>`);
    b.push(`<circle cx="${sx}" cy="${f(sy)}" r="12" fill="${C.bloom}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="12" fill="${C.ink}"/>`);
    return frame(b.join("\n"), "", "Contour lines with a dashed trail");
  }

  // ---------- side: primitives ----------
  function gradients() {
    return `<linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bloom}"/><stop offset="1" stop-color="${C.signal}"/></linearGradient>
  <linearGradient id="g2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${C.signal}"/><stop offset="1" stop-color="${C.bloom}"/></linearGradient>
  <linearGradient id="g3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.blueprint}"/><stop offset="1" stop-color="${C.bloom}"/></linearGradient>`;
  }
  function hatch(x, y, w, h, gap = 9) {
    const out = [];
    for (let lx = x; lx <= x + w; lx += gap) out.push(`<line x1="${f(lx)}" y1="${f(y)}" x2="${f(lx)}" y2="${f(y + h)}" stroke="${C.ink}" stroke-width="2.2"/>`);
    return out.join("\n");
  }
  function dots(x, y, c, rws, color) {
    const out = [];
    for (let j = 0; j < rws; j++) for (let i = 0; i < c; i++) out.push(`<circle cx="${x + i * 26}" cy="${y + j * 26}" r="3.2" fill="${color}"/>`);
    return out.join("\n");
  }
  function rings(cx, cy, n, step) {
    return Array.from({ length: n }, (_, k) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(12 + k * step)}" fill="none" stroke="${C.ink}" stroke-width="2"/>`).join("\n");
  }

  function bike() {
    const y = r(620, 680), rh = [r(470, 530), y], bb = [rh[0] + 280, y], fh = [rh[0] + 590, y];
    const seat = [rh[0] + 200, y - 260], head = [rh[0] + 510, y - 260];
    const b = [hatch(r(180, 260), 170, 300, 280)];
    const dx = ri(1160, 1220);
    if (mark) markSlot = { cx: 1300, cy: 215, w: 380, h: 190 };
    else b.push(dots(dx, 170, 9, 7, C.blueprint));
    b.push(`<g filter="url(#ink)">
  <circle cx="${f(rh[0])}" cy="${f(y)}" r="200" fill="url(#g1)"/>
  <circle cx="${f(fh[0])}" cy="${f(y)}" r="200" fill="url(#${pick(["g2", "g3"])})" style="mix-blend-mode:multiply"/>
  <polygon points="${pts([rh, seat, bb])}" fill="${C.blueprint}" style="mix-blend-mode:multiply"/>
  <polygon points="${pts([seat, head, bb])}" fill="${C.signal}" style="mix-blend-mode:multiply"/>
  <polygon points="${pts([head, fh, [fh[0] - 70, fh[1]]])}" fill="${C.ink}"/>
  <path d="M ${f(seat[0] - 80)} ${f(seat[1] - 6)} A 80 80 0 0 1 ${f(seat[0] + 80)} ${f(seat[1] - 6)} Z" fill="${C.ink}"/>
  <path d="M ${f(head[0])} ${f(head[1])} L ${f(head[0])} ${f(head[1] - 110)} A 110 110 0 0 1 ${f(head[0] + 110)} ${f(head[1])} Z" fill="${C.bloom}"/>
  </g>`);
    b.push(rings(bb[0], bb[1], 9, 7));
    b.push(`<circle cx="${f(rh[0])}" cy="${f(y)}" r="16" fill="${C.paper}"/><circle cx="${f(fh[0])}" cy="${f(y)}" r="16" fill="${C.paper}"/>`);
    return frame(b.join("\n"), gradients(), "A bicycle built from simple shapes");
  }

  function collage() {
    // A cluster of overlapping primitives, weighted to the left of center.
    const cx = r(620, 760), cy = r(460, 540);
    const b = [];
    b.push(hatch(cx + r(180, 320), cy + r(60, 160), r(120, 200), r(120, 200)));
    const dX = ri(1150, 1250), dY = ri(140, 200), dC = ri(6, 9), dR = ri(5, 7), dCol = pick([C.blueprint, C.ink]);
    if (mark) markSlot = { cx: 1310, cy: 250, w: 400, h: 240 };
    else b.push(dots(dX, dY, dC, dR, dCol));
    const shapes = [];
    const fills = ["url(#g1)", "url(#g2)", "url(#g3)", C.signal, C.blueprint, C.moss, C.ink];
    const count = Math.round(r(6, 9) * Math.sqrt(density));
    for (let k = 0; k < count; k++) {
      const x = cx + r(-380, 380), y = cy + r(-260, 260), s = r(70, 220), fill = pick(fills);
      const blend = fill === C.ink ? "" : ` style="mix-blend-mode:multiply"`;
      const kind = pick(["circle", "circle", "rect", "half", "tri"]);
      if (kind === "circle") shapes.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="${fill}"${blend}/>`);
      if (kind === "rect") shapes.push(`<rect x="${f(x - s)}" y="${f(y - s * 0.7)}" width="${f(s * 2)}" height="${f(s * 1.4)}" fill="${fill}"${blend}/>`);
      if (kind === "half") shapes.push(`<path d="M ${f(x - s)} ${f(y)} A ${f(s)} ${f(s)} 0 0 1 ${f(x + s)} ${f(y)} Z" fill="${fill}"${blend}/>`);
      if (kind === "tri") shapes.push(`<polygon points="${pts([[x - s, y + s * 0.8], [x + s, y + s * 0.8], [x + r(-s, s), y - s]])}" fill="${fill}"${blend}/>`);
    }
    b.push(`<g filter="url(#ink)">${shapes.join("\n")}
  <circle cx="${f(cx + r(-120, 120))}" cy="${f(cy + r(-80, 80))}" r="${f(r(110, 150))}" fill="${C.ink}"/></g>`);
    b.push(rings(cx + r(-120, 120), cy + r(-80, 80), 7, 8));
    b.push(`<circle cx="${f(r(1250, 1450))}" cy="${f(r(650, 850))}" r="${f(r(36, 56))}" fill="${C.bloom}"/>`);
    return frame(b.join("\n"), gradients(), "Overlapping geometric shapes");
  }


  // ---------- hero: the home intro. All three languages on one wide strip ----------
  // Transparent ground so the page surface shows through. The left ~40% stays
  // quiet (faint contours only) because the intro text sits there.
  function hero() {
    const extra = `<linearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0.22"/><stop offset="0.38" stop-color="#fff" stop-opacity="0.3"/><stop offset="0.6" stop-color="#fff" stop-opacity="1"/></linearGradient>
  <mask id="quiet"><rect width="${W}" height="${H}" fill="url(#fadeL)"/></mask>
  <linearGradient id="bundleIn" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.3" stop-color="#fff" stop-opacity="1"/></linearGradient>
  <mask id="bundleFade"><rect x="${f(W * 0.34)}" width="${f(W * 0.66)}" height="${H}" fill="url(#bundleIn)"/></mask>
  <linearGradient id="band" x1="0" y1="0" x2="1" y2="0.3">
    <stop offset="0" stop-color="${C.blueprint}"/><stop offset="${f(r(0.55, 0.7))}" stop-color="${C.blueprint}" stop-opacity="0.85"/><stop offset="1" stop-color="${C.bloom}"/></linearGradient>
  ${gradients()}`;
    const b = [];

    // 1. Passions: contour field over the whole strip, faded on the left.
    const cell = 10, cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
    const bumps = Array.from({ length: 11 }, () => ({
      x: r(-100, W + 100), y: r(-100, H + 100), s: r(180, 400), a: r(-1, 1.4), k: r(0.5, 1.2),
    }));
    const field = new Float64Array(cols * rows);
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cell, y = j * cell;
      let z = 0;
      for (const g of bumps) z += g.a * Math.exp(-(((x - g.x) ** 2) / (2 * g.s ** 2) * g.k + ((y - g.y) ** 2) / (2 * g.s ** 2)));
      field[j * cols + i] = z; lo = Math.min(lo, z); hi = Math.max(hi, z);
    }
    const nLevels = Math.round(22 * density), topo = [];
    for (let i = 1; i < nLevels; i++) {
      const level = lo + ((hi - lo) * i) / nLevels;
      topo.push(`<path d="${contours(field, cols, rows, cell, level)}" fill="none" stroke="${C.ink}" stroke-width="${i % 5 === 0 ? 2 : 1}" stroke-linecap="round"/>`);
    }
    b.push(`<g mask="url(#quiet)" opacity="0.45">${topo.join("\n")}</g>`);

    // 2. Work: grain band and line bundle across the lower right.
    const base = r(660, 720), p1 = r(0, 6.28), p2 = r(0, 6.28), x0 = W * 0.34, top = [];
    for (let x = x0; x <= W; x += 20) top.push([x, base + 70 * Math.sin(x / 260 + p1) + 30 * Math.sin(x / 110 + p2)]);
    const n = Math.round(40 * density);
    const freq = r(3.6, 5.2), twist = r(1.0, 2.0), mid = r(500, 540), amp0 = r(90, 130), lines = [], bundle = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), p = [];
      for (let x = x0 - 20; x <= W + 20; x += 10) {
        const u = (x - x0) / (W - x0);
        const amp = amp0 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u)));
        p.push([x, mid + (t - 0.5) * 320 * (0.4 + u) + amp * Math.sin(u * freq + t * twist)]);
      }
      lines.push(p);
      bundle.push(`<polyline points="${pts(p)}" fill="none" stroke="${C.ink}" stroke-width="1.1" opacity="${f(0.35 + 0.5 * t)}"/>`);
    }
    b.push(`<g mask="url(#bundleFade)">
  <path d="M ${f(x0)} ${H} L ${top.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L ")} L ${W} ${H} Z" fill="url(#band)" filter="url(#coarse)" opacity="0.9"/>
  ${bundle.join("\n")}</g>`);
    const strand = lines[Math.floor(n * 0.65)];
    for (let k = 0; k < 4; k++) {
      const [x, y] = strand[Math.floor((0.3 + 0.17 * k + r(-0.03, 0.03)) * strand.length)];
      b.push(`<circle cx="${f(x)}" cy="${f(y)}" r="11" fill="${C.signal}"/>`);
    }

    // 3. Side: a collage of primitives in the upper right.
    const mx = r(1180, 1260), my = r(70, 100), mw = r(300, 360), mh = r(240, 290);
    const dx = r(1780, 1860), dy = r(380, 410), dr = r(130, 160);
    const sx = r(2140, 2240), sy = r(170, 220);
    b.push(hatch(mx + mw + r(40, 80), my + r(110, 150), r(130, 170), r(150, 190)));
    b.push(dots(ri(1960, 2000), ri(50, 70), 6, 4, C.blueprint));
    b.push(`<g filter="url(#ink)">
  <rect x="${f(mx)}" y="${f(my)}" width="${f(mw)}" height="${f(mh)}" fill="${C.moss}" opacity="0.9"/>
  <path d="M ${f(dx - dr)} ${f(dy)} A ${f(dr)} ${f(dr)} 0 0 1 ${f(dx + dr)} ${f(dy)} Z" fill="url(#g3)" style="mix-blend-mode:multiply"/>
  <circle cx="${f(sx)}" cy="${f(sy)}" r="${f(r(110, 140))}" fill="${C.signal}" style="mix-blend-mode:multiply"/>
  <circle cx="${f(sx - r(60, 100))}" cy="${f(sy + r(60, 100))}" r="${f(r(44, 60))}" fill="${C.ink}"/>
  </g>`);
    b.push(rings(dx, dy, 8, 8));

    // 4. Passions: the dashed trail, ending under the sun.
    const tx = r(980, 1060), ty = r(760, 820), ex = sx - r(10, 40), ey = sy + r(150, 190);
    b.push(`<path d="M ${f(tx)} ${f(ty)} C ${f(tx + 260)} ${f(ty - r(80, 140))}, ${f(tx + 380)} ${f(r(480, 540))}, ${f(r(1600, 1680))} ${f(r(480, 530))} S ${f(ex - 120)} ${f(ey + 40)}, ${f(ex)} ${f(ey)}" fill="none" stroke="${C.bloom}" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/>`);
    b.push(`<circle cx="${f(tx)}" cy="${f(ty)}" r="12" fill="${C.bloom}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="12" fill="${C.ink}"/>`);

    return frame(b.join("\n"), extra, "Contours, a line bundle and simple shapes", false);
  }

  return type === "hero" ? hero() : type === "work" ? work() : type === "passions" ? passions() : subject === "bike" ? bike() : collage();
}

/** FNV-1a hash, so a slug always maps to the same seed. */
export function seedFrom(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193); }
  return (h >>> 0) % 100000;
}
