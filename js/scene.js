/* ==========================================================
   Marlowby home — 3D scenes (three.js r128)

   Two WebGL canvases share one look (same box, lights, environment):
   1. .gl-canvas   covers the hero + shelf. Draws the falling box, its
                   hot air balloon, and the box turning on the navy promo card.
   2. .scene-canvas inside the shelf card. Draws the room: wall, framed
                   map, sideboard, books, vase, the boxes already on the
                   shelf, and the falling box's shadow (an invisible
                   stand-in that only casts shadow).
   Both canvases scroll with the page, so nothing lags behind scrolling.
   Scroll progress drives the drop; motion values live in CFG and can
   be tuned live by opening the page with ?tune.

   Also renders the product photos for the "Pick your box" grid.
   ========================================================== */
(function () {
  const root = document.documentElement;
  const zone = document.querySelector(".gl-zone");            // home page only
  const shotsWanted = document.querySelector("img[data-shot]"); // product photos (home, plans, how it works)
  if (!zone && !shotsWanted && !document.querySelector(".open-zone")) return;
  const zoneCanvas = zone && zone.querySelector(".gl-canvas");
  const sceneCanvas = zone && zone.querySelector(".scene-canvas");
  const anchor = zone && zone.querySelector(".fly-anchor");
  const promoAnchor = zone && zone.querySelector(".promo-anchor");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tuneMode = /[?&]tune\b/.test(location.search);

  const glOK = (() => {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl") || c.getContext("experimental-webgl")); }
    catch (e) { return false; }
  })();
  if (!window.THREE || !THREE.RoundedBoxGeometry || !THREE.RoomEnvironment || !glOK) {
    root.classList.add("no-gl");
    return;
  }

  // Box labels use the brand fonts, so wait for them (max 3s) before drawing anything.
  const fontsReady = document.fonts
    ? Promise.race([
        Promise.all([document.fonts.load("900 80px Gabarito"), document.fonts.load("700 30px 'Instrument Sans'")]),
        new Promise((r) => setTimeout(r, 3000))])
    : Promise.resolve();
  fontsReady.then(start).catch((err) => { console.error(err); root.classList.add("no-gl"); });

  function start() {

  /* ---------- Motion settings (tunable with ?tune) ---------- */
  const DEFAULTS = {
    follow: 0.1,        // how quickly the box catches up with the scroll (lower = floatier)
    endAt: 0.56,        // the box lands when its slot is this far down the screen
    releaseStart: 0.2,  // balloons let go at this point of the drop
    releaseLen: 0.42,   // ...and take this long to float away
    spin: 34,           // degrees of turning while falling
    roll: 8,            // degrees of side-to-side swing while falling
    float: 6,           // px of gentle bobbing while hanging in the sky
    floatSpeed: 1.1,    // bobbing speed
    pitchStart: 14,     // how much of the lid you see in the sky (deg)
    yaw: -22,           // final turn of the box on the shelf (deg)
    contactShadow: 0.6, // strength of the soft shadow under the landed box
  };
  let saved = {};
  if (tuneMode) { try { saved = JSON.parse(localStorage.getItem("marlowby-tune") || "{}"); } catch (e) {} }
  const CFG = Object.assign({}, DEFAULTS, saved);

  const DEG = Math.PI / 180;
  const ROOM_PITCH = 8;                       // camera looks slightly down on the shelf
  const BOX = { w: 150, h: 104, d: 112 };     // box size in scene units
  const DESIGN_W = 1100, DESIGN_H = 620;      // shelf scene units
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeIn = (t) => t * t;
  const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const srgb = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  const C = { navy: "#14234F", blue: "#3F6FD1", sky: "#AFCBF3", cream: "#F8E6CF", amber: "#F7B731", slate: "#6E86B8" };
  const SAVANNAH = { city: "Savannah", state: "GA", num: "01", accent: C.amber, ink: C.navy };
  const SHELF = [
    { x: -380, yaw: -17, meta: { city: "Santa Fe", state: "NM", num: "02", accent: C.sky, ink: C.navy } },
    { x: -190, yaw: -26, meta: { city: "Detroit", state: "MI", num: "03", accent: C.blue, ink: "#ffffff" } },
    { x: 190, yaw: -28, meta: { city: "Portland", state: "ME", num: "04", accent: C.amber, ink: C.navy } },
    { x: 380, yaw: -19, meta: { city: "Asheville", state: "NC", num: "05", accent: C.navy, ink: "#ffffff" } },
  ];

  /* ==========================================================
     Textures, drawn on 2D canvases
     ========================================================== */
  const S = 6; // texture pixels per scene unit
  const texCache = new Map();
  function canvasTexture(key, w, h, draw) {
    if (!texCache.has(key)) {
      const c = document.createElement("canvas");
      c.width = Math.round(w); c.height = Math.round(h);
      draw(c.getContext("2d"), c.width, c.height);
      const t = new THREE.CanvasTexture(c);
      t.encoding = THREE.sRGBEncoding;
      t.anisotropy = 8;
      texCache.set(key, t);
    }
    return texCache.get(key);
  }

  function paper(g, w, h, base) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {                     // soft mottling
      const x = Math.random() * w, y = Math.random() * h, r = (0.15 + Math.random() * 0.35) * Math.max(w, h);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const dark = Math.random() < 0.5;
      gr.addColorStop(0, dark ? "rgba(120,85,50,.035)" : "rgba(255,255,255,.05)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    const n = (w * h) / 110;                           // paper fibres
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      g.fillStyle = r < 0.5 ? `rgba(110,80,50,${r * 0.12})` : `rgba(255,255,255,${(r - 0.5) * 0.16})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 5, 1);
    }
  }

  // The map-pin "o" from the logo. baseline = text baseline, size = font size.
  function pin(g, cx, baseline, size, color, hole) {
    const r = size * 0.25, cy = baseline - size * 0.37, tip = baseline + size * 0.07;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(cx, tip);
    g.bezierCurveTo(cx - r * 0.35, tip - r * 0.6, cx - r, cy + r * 0.75, cx - r, cy);
    g.arc(cx, cy, r, Math.PI, 0);
    g.bezierCurveTo(cx + r, cy + r * 0.75, cx + r * 0.35, tip - r * 0.6, cx, tip);
    g.fill();
    g.fillStyle = hole;
    g.beginPath(); g.arc(cx, cy, r * 0.38, 0, Math.PI * 2); g.fill();
  }

  function wordmark(g, cx, baseline, size, color, hole) {
    g.font = `900 ${size}px Gabarito, "Arial Rounded MT Bold", sans-serif`;
    if ("letterSpacing" in g) g.letterSpacing = `${-0.035 * size}px`;
    g.textBaseline = "alphabetic"; g.textAlign = "left";
    const a = g.measureText("Marl").width, b = g.measureText("wby").width, pw = size * 0.52;
    let x = cx - (a + pw + b) / 2;
    g.fillStyle = color; g.fillText("Marl", x, baseline);
    pin(g, x + a + pw / 2, baseline, size, color, hole);
    g.fillStyle = color; g.fillText("wby", x + a + pw, baseline);
    if ("letterSpacing" in g) g.letterSpacing = "0px";
  }

  /* ---------- Real corrugated kraft board ----------
     Every box face is drawn the way a printed shipping carton looks up close:
     uneven brown liner, the flutes faintly showing through, fibres and specks,
     scuffed edges, and one-colour navy ink that soaks into the board. */
  const KRAFT = "#B98B59", KRAFT_IN = "#C9A374";
  const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };

  function kraft(g, w, h, base = KRAFT, o = {}) {
    const R = rng(o.seed || Math.round(w * 7 + h * 13));
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {                       // paper is never one flat colour
      const x = R() * w, y = R() * h, r = (0.15 + R() * 0.45) * Math.max(w, h);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const dark = R() < 0.55;
      gr.addColorStop(0, dark ? "rgba(92,56,24,.075)" : "rgba(255,236,204,.07)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    const fl = o.flute === undefined ? Math.max(9, Math.min(w, h) / 34) : o.flute;
    if (fl) {                                            // the corrugation showing through the liner
      const vert = o.fluteDir !== "h", len = vert ? w : h;
      for (let p = 0; p < len; p += fl) {
        const gr = vert ? g.createLinearGradient(p, 0, p + fl, 0) : g.createLinearGradient(0, p, 0, p + fl);
        gr.addColorStop(0, "rgba(255,240,214,.045)"); gr.addColorStop(0.5, "rgba(84,52,22,.05)"); gr.addColorStop(1, "rgba(255,240,214,.045)");
        g.fillStyle = gr;
        if (vert) g.fillRect(p, 0, fl, h); else g.fillRect(0, p, w, fl);
      }
    }
    const n = Math.min(60000, (w * h) / 60);             // fibres
    for (let i = 0; i < n; i++) {
      const a = R();
      g.fillStyle = a < 0.62 ? `rgba(96,60,28,${0.04 + a * 0.1})` : `rgba(255,240,214,${(a - 0.62) * 0.2})`;
      const ang = R() * Math.PI, c = Math.cos(ang), s = Math.sin(ang);
      g.setTransform(c, s, -s, c, R() * w, R() * h);
      g.fillRect(0, 0, 2 + R() * 8, 1);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < n / 14; i++) {                    // specks
      g.fillStyle = `rgba(58,34,14,${0.12 + R() * 0.3})`;
      g.fillRect(R() * w, R() * h, 1 + R() * 1.6, 1 + R() * 1.6);
    }
    if (o.edges !== false) {                             // handled edges go darker
      const e = Math.min(w, h) * 0.07;
      [[0, 0, w, e, 0, 0, 0, e], [0, h - e, w, e, 0, h, 0, h - e], [0, 0, e, h, 0, 0, e, 0], [w - e, 0, e, h, w, 0, w - e, 0]]
        .forEach(([x, y, ww, hh, x0, y0, x1, y1]) => {
          const gr = g.createLinearGradient(x0, y0, x1, y1);
          gr.addColorStop(0, "rgba(72,44,18,.17)"); gr.addColorStop(1, "rgba(72,44,18,0)");
          g.fillStyle = gr; g.fillRect(x, y, ww, hh);
        });
    }
    if (o.ao) {                                          // inside the box: darker toward the floor
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "rgba(40,24,10,0)"); gr.addColorStop(1, `rgba(40,24,10,${o.ao})`);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  }

  // One-colour flexo print: drawn on its own layer, worn a little, then
  // multiplied into the board so the brown shows through the ink.
  function ink(g, w, h, draw, alpha = 0.92) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    x.fillStyle = C.navy; x.strokeStyle = C.navy;
    draw(x, w, h);
    x.globalCompositeOperation = "destination-out";
    const R = rng(w * 3 + h);
    for (let i = 0; i < (w * h) / 70; i++) {
      x.fillStyle = `rgba(0,0,0,${R() * 0.55})`;
      x.fillRect(R() * w, R() * h, 1 + R() * 2.2, 1 + R() * 2.2);
    }
    g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = "multiply"; g.drawImage(c, 0, 0); g.restore();
  }

  function spaced(g, text, x, y, size, weight = 800, track = 0.16, font = "'Instrument Sans'") {
    g.font = `${weight} ${size}px ${font}, sans-serif`;
    if ("letterSpacing" in g) g.letterSpacing = `${size * track}px`;
    g.fillText(text, x, y);
    if ("letterSpacing" in g) g.letterSpacing = "0px";
  }

  // Navy paper tape printed with the wordmark, a little translucent at the edges
  function tape(g, x, y, w, h, vertical) {
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = "#1A2A5C"; g.fillRect(x, y, w, h);
    const R = rng(Math.round(x + y * 3 + w));
    for (let i = 0; i < (w * h) / 40; i++) {
      g.fillStyle = R() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)";
      g.fillRect(x + R() * w, y + R() * h, vertical ? 1 : 3 + R() * 6, vertical ? 3 + R() * 6 : 1);
    }
    const across = vertical ? w : h, size = across * 0.34;
    g.translate(x + w / 2, y + h / 2);
    if (vertical) g.rotate(Math.PI / 2);
    const len = vertical ? h : w;
    g.fillStyle = "rgba(252,234,214,.82)"; g.textAlign = "center"; g.textBaseline = "middle";
    for (let p = -len / 2 + size * 3; p < len / 2; p += size * 7.2) spaced(g, "MARLOWBY", p, size * 0.06, size, 900, 0.12, "Gabarito");
    g.setTransform(1, 0, 0, 1, 0, 0);
    // edge sheen and the slightly lifted border
    const gr = vertical ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, "rgba(255,255,255,.16)"); gr.addColorStop(0.12, "rgba(255,255,255,0)");
    gr.addColorStop(0.88, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.22)");
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.restore();
  }

  // The city sticker: printed paper, white border, a soft gloss
  function sticker(g, cx, cy, r, meta) {
    g.save();
    g.shadowColor = "rgba(50,30,10,.28)"; g.shadowBlur = r * 0.06; g.shadowOffsetY = r * 0.025;
    g.fillStyle = "#FBF7F0"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.restore();
    g.fillStyle = meta.accent; g.beginPath(); g.arc(cx, cy, r * 0.87, 0, Math.PI * 2); g.fill();
    g.strokeStyle = meta.ink === "#ffffff" ? "rgba(255,255,255,.6)" : "rgba(20,35,79,.35)";
    g.lineWidth = r * 0.03; g.setLineDash([r * 0.07, r * 0.05]);
    g.beginPath(); g.arc(cx, cy, r * 0.75, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.fillStyle = meta.ink; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `900 ${r * 0.62}px Gabarito, sans-serif`; g.fillText(meta.num, cx, cy - r * 0.08);
    spaced(g, meta.city ? `${meta.city.toUpperCase()}, ${meta.state}` : "LOCAL GOODS", cx, cy + r * 0.43, r * 0.13, 800, 0.1);
    const gl = g.createRadialGradient(cx - r * 0.4, cy - r * 0.45, 0, cx - r * 0.4, cy - r * 0.45, r * 1.1);
    gl.addColorStop(0, "rgba(255,255,255,.28)"); gl.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  }

  // A thermal shipping label with a barcode
  function shipLabel(g, x, y, w, h, meta, rot) {
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot || 0); g.translate(-w / 2, -h / 2);
    g.shadowColor = "rgba(50,30,10,.25)"; g.shadowBlur = w * 0.02; g.shadowOffsetY = w * 0.008;
    g.fillStyle = "#FAF8F3"; g.fillRect(0, 0, w, h);
    g.shadowColor = "transparent";
    const u = w / 100;
    g.fillStyle = "#1d1d1f"; g.textAlign = "left"; g.textBaseline = "alphabetic";
    spaced(g, "MARLOWBY", 6 * u, 11 * u, 7 * u, 900, 0.04, "Gabarito");
    spaced(g, meta.city ? `BOX NO. ${meta.num} · ${meta.city.toUpperCase()}, ${meta.state}` : `BOX NO. ${meta.num}`, 6 * u, 18 * u, 3.4 * u, 700, 0.08);
    g.fillRect(6 * u, 21 * u, 88 * u, 0.6 * u);
    spaced(g, "SHIP TO", 6 * u, 27 * u, 2.8 * u, 700, 0.1);
    g.fillStyle = "rgba(29,29,31,.55)";
    [[30, 52], [35, 40], [40, 46]].forEach(([yy, ww]) => g.fillRect(6 * u, yy * u, ww * u, 2.2 * u));
    g.fillStyle = "#1d1d1f";
    const R = rng(Number(meta.num) * 31 + 7);
    for (let bx = 6 * u; bx < 94 * u;) { const bw = (0.5 + R() * 1.6) * u; if (R() < 0.62) g.fillRect(bx, h - 20 * u, bw, 13 * u); bx += bw + 0.35 * u; }
    spaced(g, `1Z ${meta.num}7 4MB ${meta.state || "US"} 0${meta.num}1`, 6 * u, h - 3.5 * u, 2.6 * u, 600, 0.12);
    g.restore();
  }

  function frontTex(meta, dims) {
    return canvasTexture(`front-${meta.num}-${dims.w}x${dims.h}`, dims.w * S, dims.h * S, (g, w, h) => {
      kraft(g, w, h);
      ink(g, w, h, (x) => {
        const size = Math.min(w * 0.17, h * 0.27);
        wordmark(x, w / 2, h * 0.5, size, C.navy, "#ffffff");
        x.textAlign = "center"; x.textBaseline = "alphabetic";
        spaced(x, "A NEW U.S. CITY, EVERY MONTH", w / 2, h * 0.5 + size * 0.48, size * 0.15, 800, 0.2);
        // handling marks, bottom left
        const a = size * 0.32, bx = w * 0.08, by = h * 0.9;
        x.lineWidth = a * 0.16; x.lineCap = "square";
        [0, a * 0.75].forEach((dx) => {
          x.beginPath(); x.moveTo(bx + dx + a * 0.25, by); x.lineTo(bx + dx + a * 0.25, by - a); x.stroke();
          x.beginPath(); x.moveTo(bx + dx, by - a * 0.7); x.lineTo(bx + dx + a * 0.25, by - a); x.lineTo(bx + dx + a * 0.5, by - a * 0.7); x.stroke();
        });
        x.fillRect(bx - a * 0.1, by + a * 0.12, a * 1.45, a * 0.12);
        x.textAlign = "right";
        spaced(x, `NO. ${meta.num}`, w * 0.92, h * 0.9, size * 0.24, 900, 0.1);
      });
    });
  }

  function sideTex(meta, dims) {
    return canvasTexture(`side-${meta.num}-${dims.d}x${dims.h}`, dims.d * S, dims.h * S, (g, w, h) => {
      kraft(g, w, h);
      const tw = dims.w * 0.16 * S;                       // the tape coming down from the top
      tape(g, w / 2 - tw / 2, -4, tw, h * 0.3, true);
      sticker(g, w / 2, h * 0.62, Math.min(w, h) * 0.24, meta);
    });
  }

  function backTex(meta, dims) {
    return canvasTexture(`back-${meta.num}-${dims.w}x${dims.h}`, dims.w * S, dims.h * S, (g, w, h) => {
      kraft(g, w, h);
      ink(g, w, h, (x) => {
        x.textAlign = "center"; x.textBaseline = "middle";
        const s = Math.min(w, h) * 0.06;
        spaced(x, "KEEP IT. THEY STACK.", w / 2, h * 0.46, s * 1.25, 900, 0.14, "Gabarito");
        spaced(x, `BOX NO. ${meta.num} · ${meta.city.toUpperCase()}, ${meta.state}`, w / 2, h * 0.6, s * 0.7, 700, 0.2);
      }, 0.85);
    });
  }

  function topTex(meta, dims) {
    return canvasTexture(`top-${meta.num}-${dims.w}x${dims.d}`, dims.w * S, dims.d * S, (g, w, h) => {
      kraft(g, w, h, KRAFT, { fluteDir: "h" });
      g.fillStyle = "rgba(60,36,14,.35)"; g.fillRect(0, h / 2 - 1, w, 2);   // the seam where the flaps meet
      const tw = dims.w * 0.16 * S;
      tape(g, -4, h / 2 - tw / 2, w + 8, tw, false);
      const lw = w * 0.34;
      shipLabel(g, w * 0.58, h * 0.6, lw, lw * 0.62, meta, -0.04);
      ink(g, w, h, (x) => {
        x.textAlign = "left"; x.textBaseline = "alphabetic";
        spaced(x, "LOCAL GOODS · HANDLE WITH CARE", w * 0.06, h * 0.16, Math.min(w, h) * 0.045, 800, 0.18);
      }, 0.8);
    });
  }

  const plainTex = (dims, base) => canvasTexture(`plain-${base}-${dims.w}x${dims.h}`, dims.w * S * 0.5, dims.h * S * 0.5,
    (g, w, h) => { kraft(g, w, h, base); });

  const boxGeoCache = new Map();
  function boxGeometry(dims) {
    const k = `${dims.w}x${dims.h}x${dims.d}`;
    if (!boxGeoCache.has(k)) boxGeoCache.set(k, new THREE.RoundedBoxGeometry(dims.w, dims.h, dims.d, 2, Math.min(dims.w, dims.h) * 0.012));
    return boxGeoCache.get(k);
  }
  function kraftMat(map, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({ map, bumpMap: map, bumpScale: 0.55, roughness: 0.92, metalness: 0, envMapIntensity: 0.55 }, extra));
  }
  function makeBox(meta, dims = BOX) {
    // face order: +x (right), -x (left), +y (top), -y (bottom), +z (front), -z (back)
    const side = kraftMat(sideTex(meta, dims));
    const mats = [side, side, kraftMat(topTex(meta, dims)), kraftMat(plainTex(dims, "#B88F60")), kraftMat(frontTex(meta, dims)), kraftMat(backTex(meta, dims))];
    const mesh = new THREE.Mesh(boxGeometry(dims), mats);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  /* ---------- Hot air balloon ----------
     One striped envelope in the Marlowby colours carries the box, with the
     ropes running from the mouth ring down to the box. A tail of flags trails
     off it: one flag per city on the 2027 route, each with that city's
     landmark (the same landmarks its skyline is built from in js/skylines.js). */
  const ROUTE_FLAGS = [ // key, flag colour, ink
    ["sav", C.amber, C.navy], ["sf", C.blue, "#FBF7F0"], ["det", C.navy, C.amber], ["pme", C.sky, C.navy],
    ["ash", "#F4EBDD", C.navy], ["tuc", C.amber, C.navy], ["msp", C.blue, "#FBF7F0"], ["boi", C.navy, C.amber],
    ["hdr", C.sky, C.navy], ["lou", "#F4EBDD", C.navy], ["lan", C.amber, C.navy],
  ];
  // Landmark marks, drawn white-on-colour in a 100 x 100 box. `ink` draws, `bg` cuts.
  const LANDMARKS = {
    sav(g, ink, bg) {        // Cathedral of St. John the Baptist: twin spires
      g.fillStyle = ink;
      g.fillRect(26, 52, 48, 43);
      g.beginPath(); g.moveTo(26, 53); g.lineTo(50, 36); g.lineTo(74, 53); g.fill();
      [[18, 30], [68, 30]].forEach(([x, y]) => {
        g.fillRect(x, y, 14, 65);
        g.beginPath(); g.moveTo(x - 1, y); g.lineTo(x + 7, y - 24); g.lineTo(x + 15, y); g.fill();
        g.fillRect(x + 6, y - 31, 2, 8); g.fillRect(x + 4, y - 28, 6, 2);
      });
      g.fillStyle = bg;
      g.beginPath(); g.arc(50, 60, 6, 0, 7); g.fill();
      g.beginPath(); g.moveTo(43, 95); g.lineTo(43, 80); g.arc(50, 80, 7, Math.PI, 0); g.lineTo(57, 95); g.fill();
      [[21, 44], [71, 44]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y + 12); g.lineTo(x, y + 4); g.arc(x + 4, y + 4, 4, Math.PI, 0); g.lineTo(x + 8, y + 12); g.fill(); });
    },
    sf(g, ink, bg) {         // adobe, stepped, with vigas
      g.fillStyle = ink;
      g.fillRect(8, 60, 84, 35); g.fillRect(20, 42, 56, 20); g.fillRect(36, 26, 26, 18);
      [[4, 63], [16, 45], [32, 29]].forEach(([x, y]) => { for (let i = 0; i < 3; i++) g.fillRect(x, y + i * 6, 6, 3); });
      g.fillStyle = bg;
      g.fillRect(24, 70, 10, 12); g.fillRect(64, 70, 10, 12); g.fillRect(44, 72, 12, 23); g.fillRect(44, 48, 9, 9);
    },
    det(g, ink, bg) {        // Renaissance Center
      g.fillStyle = ink;
      g.fillRect(9, 52, 13, 43); g.fillRect(78, 52, 13, 43);
      g.fillRect(23, 36, 15, 59); g.fillRect(62, 36, 15, 59);
      g.fillRect(40, 12, 20, 83);
      g.beginPath(); g.ellipse(50, 12, 10, 3, 0, 0, 7); g.fill();
      g.fillRect(4, 88, 92, 7);
      g.fillStyle = bg;
      for (let y = 18; y < 86; y += 7) g.fillRect(40, y, 20, 1.6);
      for (let y = 42; y < 86; y += 7) { g.fillRect(23, y, 15, 1.4); g.fillRect(62, y, 15, 1.4); }
    },
    pme(g, ink, bg) {        // Portland Head Light
      g.fillStyle = ink;
      g.globalAlpha = 0.45;
      g.beginPath(); g.moveTo(50, 22); g.lineTo(4, 10); g.lineTo(4, 30); g.fill();
      g.beginPath(); g.moveTo(50, 22); g.lineTo(96, 10); g.lineTo(96, 30); g.fill();
      g.globalAlpha = 1;
      g.beginPath(); g.moveTo(41, 32); g.lineTo(59, 32); g.lineTo(65, 88); g.lineTo(35, 88); g.fill();
      g.fillRect(43, 17, 14, 13); g.fillRect(37, 30, 26, 3);
      g.beginPath(); g.moveTo(40, 17); g.lineTo(50, 7); g.lineTo(60, 17); g.fill();
      g.beginPath(); g.ellipse(50, 94, 40, 8, 0, Math.PI, 0); g.fill();
      g.fillStyle = bg; g.fillRect(45, 20, 10, 7); g.fillRect(36, 56, 28, 6); g.fillRect(47, 70, 6, 10);
    },
    ash(g, ink) {            // Blue Ridge ridgelines
      g.fillStyle = ink;
      [[0.4, 40, [[0, 62], [18, 44], [34, 52], [56, 30], [76, 46], [100, 36]]],
       [0.7, 60, [[0, 70], [22, 56], [44, 66], [66, 48], [86, 60], [100, 54]]],
       [1, 80, [[0, 82], [26, 68], [50, 80], [72, 66], [100, 78]]]].forEach(([a, , pts]) => {
        g.globalAlpha = a; g.beginPath(); g.moveTo(0, 96);
        pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(100, 96); g.fill();
      });
      g.globalAlpha = 1;
      g.beginPath(); g.arc(74, 22, 9, 0, 7); g.fill();
    },
    tuc(g, ink) {            // saguaro
      g.fillStyle = ink;
      const rr = (x, y, w, h) => { const r = Math.min(w, h) / 2; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
      rr(42, 10, 16, 88); rr(24, 26, 12, 34); rr(24, 50, 24, 12); rr(64, 18, 12, 30); rr(52, 40, 24, 12);
      g.fillRect(8, 92, 84, 4);
    },
    msp(g, ink, bg) {        // Stone Arch Bridge
      g.fillStyle = ink;
      g.fillRect(2, 40, 96, 46); g.fillRect(0, 36, 100, 5);
      g.fillStyle = bg;
      [14, 38, 62, 86].forEach((x) => { g.beginPath(); g.moveTo(x - 9, 86); g.lineTo(x - 9, 62); g.arc(x, 62, 9, Math.PI, 0); g.lineTo(x + 9, 86); g.fill(); });
      g.fillStyle = ink; g.globalAlpha = 0.5;
      [90, 95].forEach((y, i) => g.fillRect(6 + i * 10, y, 80 - i * 20, 2));
      g.globalAlpha = 1;
    },
    boi(g, ink, bg) {        // Idaho State Capitol
      g.fillStyle = ink;
      g.fillRect(8, 70, 84, 25); g.fillRect(4, 66, 92, 5);
      g.fillRect(33, 46, 34, 20); g.fillRect(30, 43, 40, 4);
      g.beginPath(); g.arc(50, 43, 16, Math.PI, 0); g.fill();
      g.fillRect(46, 18, 8, 12); g.beginPath(); g.arc(50, 18, 4, Math.PI, 0); g.fill(); g.fillRect(49, 8, 2, 7);
      g.fillStyle = bg;
      for (let x = 14; x < 88; x += 9) g.fillRect(x, 74, 4, 17);
      for (let x = 37; x < 64; x += 7) g.fillRect(x, 49, 3, 14);
    },
    hdr(g, ink) {            // Mount Hood
      g.fillStyle = ink;
      g.globalAlpha = 0.5;
      g.beginPath(); g.moveTo(2, 94); g.lineTo(50, 12); g.lineTo(98, 94); g.fill();
      g.globalAlpha = 1;
      g.beginPath(); g.moveTo(50, 12); g.lineTo(67, 41); g.lineTo(59, 36); g.lineTo(53, 46); g.lineTo(46, 35); g.lineTo(38, 43); g.lineTo(33, 41); g.fill();
      g.beginPath(); g.moveTo(0, 96); g.lineTo(18, 80); g.lineTo(30, 88); g.lineTo(48, 76); g.lineTo(70, 90); g.lineTo(86, 80); g.lineTo(100, 88); g.lineTo(100, 96); g.fill();
    },
    lou(g, ink, bg) {        // a horseshoe, for the racing
      g.strokeStyle = ink; g.lineWidth = 15; g.lineCap = "butt";
      g.beginPath(); g.arc(50, 50, 28, 0.7 * Math.PI, 2.3 * Math.PI); g.stroke();
      g.fillStyle = ink;
      [0.7, 2.3].forEach((a) => { const x = 50 + Math.cos(a * Math.PI) * 28, y = 50 + Math.sin(a * Math.PI) * 28; g.fillRect(x - 9, y - 2, 18, 8); });
      g.fillStyle = bg;
      [0.85, 1.05, 1.25, 1.75, 1.95, 2.15].forEach((a) => { g.beginPath(); g.arc(50 + Math.cos(a * Math.PI) * 28, 50 + Math.sin(a * Math.PI) * 28, 2.2, 0, 7); g.fill(); });
    },
    lan(g, ink, bg) {        // barn with a gambrel roof, and a silo
      g.fillStyle = ink;
      g.fillRect(8, 52, 62, 43);
      g.beginPath(); g.moveTo(4, 54); g.lineTo(16, 32); g.lineTo(39, 20); g.lineTo(62, 32); g.lineTo(74, 54); g.fill();
      g.fillRect(77, 34, 15, 61); g.beginPath(); g.arc(84.5, 34, 7.5, Math.PI, 0); g.fill();
      g.fillStyle = bg;
      g.fillRect(27, 66, 24, 29); g.fillRect(34, 36, 10, 10);
      g.fillRect(77, 48, 15, 1.6); g.fillRect(77, 62, 15, 1.6); g.fillRect(77, 76, 15, 1.6);
      g.strokeStyle = ink; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(27, 66); g.lineTo(51, 95); g.moveTo(51, 66); g.lineTo(27, 95); g.stroke();
    },
  };

  // Profile of the envelope: round crown, tapering to the mouth.
  const ENV = { mouthY: 150, mouthR: 27, R: 106, top: 400 };
  ENV.cy = ENV.top - ENV.R;
  function envR(y) {
    if (y >= ENV.cy) return Math.sqrt(Math.max(0, ENV.R * ENV.R - (y - ENV.cy) * (y - ENV.cy)));
    const u = (y - ENV.mouthY) / (ENV.cy - ENV.mouthY);
    return ENV.mouthR + (ENV.R - ENV.mouthR) * Math.sin(u * Math.PI / 2);
  }
  const GORES = 16;
  // Soft teardrop of light, for the burner flame and its glow.
  function flameTexture() {
    return canvasTexture("flame-2", 128, 256, (g, w, h) => {
      g.save(); g.translate(w / 2, h * 0.52); g.scale(1, 1.85);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, w / 2);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.75)");
      gr.addColorStop(0.7, "rgba(255,255,255,.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w / 2, 0, 7); g.fill(); g.restore();
    });
  }
  function glowTexture() {
    return canvasTexture("flame-glow", 128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
  }
  // Fabric: displaces a lathe's vertices so each gore bulges between its
  // seams, the lower skirt ripples, and the whole thing breathes a little.
  function fabric(geo, opts) {
    const pos = geo.attributes.position, base = pos.array.slice();
    const n = pos.count, info = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const x = base[i * 3], z = base[i * 3 + 2], y = base[i * 3 + 1];
      info[i * 2] = Math.atan2(x, z); info[i * 2 + 1] = y;
    }
    return (t) => {
      const a = pos.array;
      for (let i = 0; i < n; i++) {
        const phi = info[i * 2], y = info[i * 2 + 1];
        const m = opts(phi, y, t);
        a[i * 3] = base[i * 3] * m; a[i * 3 + 1] = base[i * 3 + 1]; a[i * 3 + 2] = base[i * 3 + 2] * m;
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    };
  }
  function makeBalloons() {
    const group = new THREE.Group();
    const mats = [];
    const fade = (m) => { m.transparent = true; mats.push(m); return m; };

    /* ---- envelope ---- */
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const y = ENV.mouthY + (ENV.top - ENV.mouthY) * (i / 72);
      pts.push(new THREE.Vector2(Math.max(0.0001, envR(y)), y));
    }
    const gores = canvasTexture("balloon-gores-2", 2048, 1024, (g, w, h) => {
      const cols = [C.amber, "#FBF7F0", C.navy, "#FBF7F0"], gw = w / GORES;
      for (let i = 0; i < GORES; i++) {
        g.fillStyle = cols[i % 4]; g.fillRect(i * gw, 0, gw + 1, h);
        const sh = g.createLinearGradient(i * gw, 0, (i + 1) * gw, 0);   // panel shading: darker at the seams
        sh.addColorStop(0, "rgba(10,20,50,.22)"); sh.addColorStop(0.18, "rgba(10,20,50,0)");
        sh.addColorStop(0.82, "rgba(10,20,50,0)"); sh.addColorStop(1, "rgba(10,20,50,.22)");
        g.fillStyle = sh; g.fillRect(i * gw, 0, gw, h);
      }
      g.fillStyle = C.navy; g.fillRect(0, 0, w, h * 0.045);
      g.fillRect(0, h * 0.87, w, h * 0.13);
      g.fillStyle = C.amber; g.fillRect(0, h * 0.85, w, h * 0.01);
      g.fillStyle = "rgba(20,35,79,.35)";
      for (let i = 0; i <= GORES; i++) g.fillRect(i * gw - 1.5, 0, 3, h);           // load tapes
      g.fillStyle = "rgba(20,35,79,.14)";
      for (let j = 1; j < 10; j++) g.fillRect(0, h * 0.045 + j * h * 0.082, w, 2); // horizontal seams
      for (let k = 0; k < 2600; k++) {                                              // ripstop weave
        g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.05)";
        g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 30, 1);
      }
    });
    const envMat = fade(new THREE.MeshStandardMaterial({ map: gores, roughness: 0.74, metalness: 0, envMapIntensity: 0.85, side: THREE.DoubleSide }));
    const envGeo = new THREE.LatheGeometry(pts, 128);
    const envelope = new THREE.Mesh(envGeo, envMat);
    const span = ENV.top - ENV.mouthY;
    const envSkin = fabric(envGeo, (phi, y, t) => {
      const hn = (y - ENV.mouthY) / span;
      const panel = Math.abs(Math.sin((GORES / 2) * phi));                // 0 at a load tape, 1 mid-panel
      let m = 1 + 0.045 * Math.sin(Math.PI * Math.min(1, hn * 1.15)) * (panel - 0.62);
      const low = Math.max(0, 1 - hn / 0.4);                               // loose fabric near the mouth
      m += low * low * 0.05 * Math.sin(phi * 37 + Math.sin(t * 1.4 + phi * 3) * 1.6) * (0.55 + 0.45 * Math.sin(y * 0.11 - t * 2.2));
      m += 0.012 * Math.sin(phi * 2 + t * 0.7) * Math.sin(Math.PI * hn);    // breathing
      return m;
    });
    envSkin(0);
    group.add(envelope);

    /* ---- skirt below the mouth, burner, ropes ---- */
    const skirtPts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; skirtPts.push(new THREE.Vector2(ENV.mouthR + 4 * (1 - u) + 1.2 * Math.sin(u * Math.PI), ENV.mouthY - 12 + 12 * u)); }
    const skirtGeo = new THREE.LatheGeometry(skirtPts, 64);
    const skirtMat = fade(new THREE.MeshStandardMaterial({ color: srgb(C.navy), roughness: 0.85, side: THREE.DoubleSide }));
    const skirt = new THREE.Mesh(skirtGeo, skirtMat);
    const skirtSkin = fabric(skirtGeo, (phi, y, t) => 1 + 0.07 * Math.sin(phi * 13 + t * 2.4 + y * 0.2) * ((ENV.mouthY - y) / 12));
    skirtSkin(0);
    group.add(skirt);

    const navyMat = fade(new THREE.MeshStandardMaterial({ color: srgb("#2A2F3A"), roughness: 0.4, metalness: 0.7 }));
    const BURN_Y = 82;
    const burner = new THREE.Group(); burner.position.y = BURN_Y;
    const coil = new THREE.Mesh(new THREE.TorusGeometry(8, 1.8, 8, 24), navyMat); coil.rotation.x = Math.PI / 2;
    const can = new THREE.Mesh(new THREE.CylinderGeometry(5, 7, 9, 16), navyMat); can.position.y = -5;
    const frameRing = new THREE.Mesh(new THREE.TorusGeometry(17, 1.1, 6, 28), navyMat); frameRing.rotation.x = Math.PI / 2; frameRing.position.y = -6;
    burner.add(coil, can, frameRing);
    group.add(burner);
    const ropeMat = fade(new THREE.MeshStandardMaterial({ color: srgb("#E9DFC9"), roughness: 0.8 }));
    const tie = new THREE.Vector3(0, 58, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const from = new THREE.Vector3(Math.cos(a) * ENV.mouthR, ENV.mouthY, Math.sin(a) * ENV.mouthR);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(from, tie), 1, 0.65, 5), ropeMat));
    }
    const hub = new THREE.Mesh(new THREE.SphereGeometry(3, 10, 8), navyMat); hub.position.copy(tie);
    group.add(hub);

    /* ---- the flame: blue core, yellow body, orange tongues, and a glow ---- */
    const ftex = flameTexture(), gtex = glowTexture();
    const flameMat = (hex, add) => new THREE.SpriteMaterial({ map: ftex, color: srgb(hex), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, transparent: true, depthWrite: false });
    const flame = new THREE.Group(); flame.position.y = BURN_Y + 3;
    const layers = [
      { hex: "#E8480C", w: 56, h: 130, o: 0.85, ph: 0.0 },
      { hex: "#FF8A1E", w: 44, h: 108, o: 0.95, ph: 1.3 },
      { hex: "#FFC43A", w: 30, h: 84, o: 1.0, ph: 2.1 },
      { hex: "#FFF3C4", w: 16, h: 52, o: 1.0, ph: 3.4, add: true },
      { hex: "#6F9BFF", w: 12, h: 16, o: 1.0, ph: 0.7, core: true, add: true },
    ].map((L) => { const s = new THREE.Sprite(flameMat(L.hex, L.add)); s.center.set(0.5, 0.14); L.s = s; flame.add(s); return L; });
    const tongues = [0, 1, 2].map((i) => { const s = new THREE.Sprite(flameMat("#FF7A1C")); s.center.set(0.5, 0.1); flame.add(s); return { s, ph: i * 2.3, dx: (i - 1) * 5 }; });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: srgb("#FF9A3C"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    glow.position.y = ENV.mouthY + 4;
    const inner = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: srgb("#E8651A"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false }));
    inner.position.set(0, ENV.mouthY + 34, 8);
    const light = new THREE.PointLight(0xffa24a, 0, 320, 1.4); light.position.y = ENV.mouthY + 30;
    group.add(flame, glow, inner, light);

    /* ---- the tail of flags: a rope that hangs, swings and drags in the air ---- */
    const tail = new THREE.Group();
    const ay = ENV.cy - 40, ar = envR(ay), aang = 0.12;
    tail.position.set(Math.sin(aang + Math.PI / 2) * ar * 0.98, ay, Math.cos(aang + Math.PI / 2) * -ar * 0.98);
    tail.position.set(ar * Math.cos(-aang) * 0.98, ay, ar * Math.sin(aang) * 0.98);
    const NODES = 46, SEG = 8;
    const P = [], Q = [];
    for (let i = 0; i < NODES; i++) {
      const a = Math.min(i * 0.05, 1.1);
      const v = new THREE.Vector3(i * SEG * Math.cos(a) * 0.9, -i * SEG * Math.sin(a) * 0.9, 0);
      P.push(v); Q.push(v.clone());
    }
    const DIR = new THREE.Vector3(Math.cos(-0.15), Math.sin(-0.15), 0.1).normalize();
    // the rope itself: a flat ribbon rebuilt from the nodes every frame
    const ropeGeo = new THREE.BufferGeometry();
    const rp = new Float32Array(NODES * 2 * 3);
    ropeGeo.setAttribute("position", new THREE.BufferAttribute(rp, 3));
    const idx = []; for (let i = 0; i < NODES - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    ropeGeo.setIndex(idx);
    const ropeLineMat = new THREE.MeshBasicMaterial({ color: srgb("#E9DFC9"), side: THREE.DoubleSide }); mats.push(ropeLineMat);
    const rope = new THREE.Mesh(ropeGeo, ropeLineMat);
    rope.frustumCulled = false;
    tail.add(rope);
    // flags: cloth swallowtails, the classic bunting shape: a sewn sleeve
    // on the rope, a stitched hem, the city's landmark, and a deep V cut
    // into the free end so it reads as a flag at any size
    const FW = 27, FH = 44, NOTCH = 0.64;
    const flags = [];
    ROUTE_FLAGS.forEach(([key, bgc, ink], i) => {
      const tex = canvasTexture("flag4-" + key, 256, 416, (g, w, h) => {
        const nY = h * NOTCH;
        g.fillStyle = bgc; g.fillRect(0, 0, w, h);
        // the landmark, large and centred in the square part of the flag
        g.save(); g.translate(w / 2 - 84, 44); g.scale(1.68, 1.68); LANDMARKS[key](g, ink, bgc); g.restore();
        // sleeve: a darker fold of the same cloth around the rope
        g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, 0, w, 22);
        g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, 22, w, 2);
        // stitched hem, following the outline in from the edge
        g.save(); g.strokeStyle = ink; g.globalAlpha = 0.45; g.lineWidth = 3; g.setLineDash([11, 8]);
        g.beginPath(); g.moveTo(12, 34); g.lineTo(w - 12, 34); g.lineTo(w - 12, h - 16); g.lineTo(w / 2, nY - 14); g.lineTo(12, h - 16); g.closePath(); g.stroke();
        g.restore();
        // the swallowtail
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = "#000"; g.globalAlpha = 1;               // a full cut, not a tint
        g.beginPath(); g.moveTo(-2, h + 2); g.lineTo(w / 2, nY); g.lineTo(w + 2, h + 2); g.fill();
      });
      const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.5 }); mats.push(m);
      const geo = new THREE.PlaneGeometry(FW, FH, 6, 10); geo.translate(0, -FH / 2, 0);
      const base = geo.attributes.position.array.slice();
      const mesh = new THREE.Mesh(geo, m);
      const holder = new THREE.Group(); holder.add(mesh); tail.add(holder);
      flags.push({ holder, mesh, geo, base, node: 3 + i * 4, ph: i * 1.7 });
    });
    group.add(tail);

    const gL = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), wPos = new THREE.Vector3(), lastW = new THREE.Vector3(), wScale = new THREE.Vector3();
    let lastT = null, haveLast = false, settle = 160;
    function step(dt, t, still, push) {
      const grav = gL.clone().multiplyScalar(230);
      for (let i = 2; i < NODES; i++) {
        const p = P[i], q = Q[i];
        const vx = (p.x - q.x) * 0.96, vy = (p.y - q.y) * 0.96, vz = (p.z - q.z) * 0.96;
        q.copy(p);
        const k = i / NODES, gust = still ? 0 : 1;
        const wx = 290 + gust * (22 * Math.sin(t * 0.5) + 10 * Math.sin(t * 1.3 + i * 0.25));
        const wy = gust * 12 * Math.sin(t * 1.1 + i * 0.3);
        const wz = gust * 8 * Math.sin(t * 0.9 + i * 0.2);
        p.x += vx + (grav.x + wx * (1.25 - 0.65 * k)) * dt * dt + push.x;
        if (p.x < i * 2.2) p.x += (i * 2.2 - p.x) * 0.3;          // the tail never swings back under the box
        p.y += vy + (grav.y + wy) * dt * dt + push.y;
        p.z += vz + (grav.z + wz - p.z * 6) * dt * dt + push.z;
      }
      P[0].set(0, 0, 0); P[1].copy(DIR).multiplyScalar(SEG);
      for (let it = 0; it < 14; it++) {
        for (let i = 0; i < NODES - 1; i++) {                       // length
          const a = P[i], b = P[i + 1], d = b.clone().sub(a), len = d.length() || 1, diff = (len - SEG) / len;
          if (i < 1) b.addScaledVector(d, -diff); else { a.addScaledVector(d, diff * 0.5); b.addScaledVector(d, -diff * 0.5); }
        }
        for (let i = 0; i < NODES - 2; i++) {                       // a little stiffness
          const a = P[i], b = P[i + 2], d = b.clone().sub(a), len = d.length() || 1;
          if (len < SEG * 1.94) { const diff = (len - SEG * 1.94) / len * 0.3; if (i > 1) a.addScaledVector(d, diff * 0.5); b.addScaledVector(d, -diff * 0.5); }
        }
        P[0].set(0, 0, 0); P[1].copy(DIR).multiplyScalar(SEG);
      }
    }
    function draw(t, still) {
      for (let i = 0; i < NODES; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(NODES - 1, i + 1)];
        const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1, nx = -ty / l * 0.7, ny = tx / l * 0.7;
        rp.set([P[i].x + nx, P[i].y + ny, P[i].z, P[i].x - nx, P[i].y - ny, P[i].z], i * 6);
      }
      ropeGeo.attributes.position.needsUpdate = true;
      // Each flag's top edge is laid along the rope between the nodes either side of
      // it, so it sits on the line; its angle eases to follow and never flips over.
      flags.forEach((f) => {
        const n = f.node, a = P[Math.max(0, n - 2)], b = P[Math.min(NODES - 1, n + 2)];
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        if (f.ang === undefined) f.ang = ang;
        let d = ang - f.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
        f.ang += d * 0.35;
        f.holder.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
        f.holder.rotation.set(0, 0, f.ang);
        f.mesh.rotation.z = -f.ang * 0.25;                  // hang a touch toward plumb, still pinned at the top
        const sway = still ? 0 : 1;
        f.mesh.rotation.x = sway * 0.07 * Math.sin(t * 1.4 + f.ph);
        const pa = f.geo.attributes.position.array, bs = f.base;
        for (let v = 0; v < pa.length; v += 3) {
          const down = -bs[v + 1] / FH, across = (bs[v] + FW / 2) / FW;
          pa[v + 2] = sway * down * down * 1.1 * Math.sin(t * 2.2 + across * 2.5 + f.ph);
          pa[v] = bs[v];
        }
        f.geo.attributes.position.needsUpdate = true;
        f.geo.computeVertexNormals();
      });
    }

    group.userData.mats = mats;
    group.userData.sway = [];
    // burn: 1 full flame .. 0 pilot light. alpha: overall fade when the balloon lets go.
    group.userData.tick = (t, still, burn = 1, alpha = 1) => {
      const narrow = window.innerWidth < 700, m = still ? 0 : 1;
      const fading = alpha < 0.999;
      flags.forEach((f) => { f.mesh.material.transparent = fading; });
      ropeLineMat.transparent = fading;
      tail.scale.setScalar(narrow ? 0.72 : 1);
      // skin
      if (!still || lastT === null) { envSkin(t); skirtSkin(t); }
      envelope.rotation.y = -0.2 + Math.sin(t * 0.4) * 0.05 * m;
      // flame
      const fl = 0.18 + 0.82 * burn;
      const flick = (ph, f) => 1 + m * (0.12 * Math.sin(t * 17 * f + ph) + 0.08 * Math.sin(t * 31 * f + ph * 2.1) + 0.05 * Math.sin(t * 53 + ph));
      layers.forEach((L) => {
        const k = L.core ? 0.6 + 0.4 * fl : fl, fk = flick(L.ph, 1);
        L.s.scale.set(L.w * (0.75 + 0.25 * fl) * (2 - fk) * 0.9 + L.w * 0.1, L.h * k * fk, 1);
        L.s.material.opacity = L.o * alpha * (L.core ? 1 : 0.35 + 0.65 * fl);
        L.s.position.x = m * Math.sin(t * 9 + L.ph) * 0.8 * fl;
      });
      tongues.forEach((T) => {
        const life = (t * 2.2 + T.ph) % 1;
        T.s.position.set(T.dx * (1 - life) + m * Math.sin(t * 11 + T.ph) * 2, 18 * fl + life * 60 * fl, 0);
        const sz = (1 - life) * 18 * fl;
        T.s.scale.set(sz * 0.7, sz * 1.6, 1);
        T.s.material.opacity = (still ? 0 : 0.85) * (1 - life) * fl * alpha;
      });
      const gk = fl * flick(5, 0.6);
      glow.scale.setScalar(70 + 110 * fl * gk);
      glow.material.opacity = (0.08 + 0.32 * fl) * alpha * gk;
      inner.scale.set(150 * (0.6 + 0.4 * fl), 90 * (0.6 + 0.4 * fl), 1);
      inner.material.opacity = 0.3 * fl * gk * alpha;
      light.intensity = (0.4 + 2.4 * fl) * gk * alpha;
      // rope physics
      group.updateMatrixWorld();
      group.getWorldQuaternion(tmpQ); tmpQ.invert();
      gL.set(0, -1, 0).applyQuaternion(tmpQ);
      tail.getWorldPosition(wPos); tail.getWorldScale(wScale);
      const push = new THREE.Vector3();
      if (haveLast && !still) {
        push.copy(wPos).sub(lastW).divideScalar(wScale.x || 1).applyQuaternion(tmpQ).multiplyScalar(-0.18);
        if (push.length() > 3) push.setLength(3);
      }
      lastW.copy(wPos); haveLast = true;
      const dt = lastT === null ? 1 / 60 : Math.min(1 / 30, Math.max(1 / 240, t - lastT));
      lastT = t;
      const steps = settle > 0 ? 6 : 2; settle = Math.max(0, settle - 1);
      for (let s = 0; s < steps; s++) step(dt / 2, t, still, s === 0 ? push : new THREE.Vector3());
      draw(t, still);
    };
    group.userData.tick(0, true, 1, 1);
    return group;
  }

  /* ==========================================================
     Shared renderer setup
     ========================================================== */
  const KEY_DIR = new THREE.Vector3(-0.55, 0.9, 0.75).normalize();
  function makeRenderer(canvas, opts = {}) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, ...opts });
    r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.12;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    return r;
  }
  function makeEnvironment(renderer) {
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return env;
  }
  function keyLight(intensity = 1.25) {
    const l = new THREE.DirectionalLight(0xfff3e4, intensity);
    return l;
  }

  // Soft contact shadow texture (a blurred dark blob, strongest in the middle)
  const blobTex = canvasTexture("blob", 256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, "rgba(20,25,45,.75)"); gr.addColorStop(0.45, "rgba(20,25,45,.45)"); gr.addColorStop(1, "rgba(20,25,45,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  blobTex.encoding = THREE.LinearEncoding;
  const PLANS = {
    postcard: { w: 120, h: 50, d: 90 },
    neighborhood: BOX,
    grandtour: { w: 236, h: 172, d: 166 },
  };
  // shared material helper; defined before the early exit below because the
  // box-opening scene on city pages needs it too
  const std = (opts) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0 }, opts));
  if (!zone) {               // city pages and pages with product photos: no drop scene
    if (shotsWanted) (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(renderProducts);
    (window.requestIdleCallback || ((f) => setTimeout(f, 220)))(shootSkylines);
    driveOpenScene();
    return;
  }

  /* ==========================================================
     1. The room (inside the shelf card)
     ========================================================== */
  const roomR = makeRenderer(sceneCanvas);
  roomR.shadowMap.enabled = true;
  roomR.shadowMap.type = THREE.PCFSoftShadowMap;
  const roomScene = new THREE.Scene();
  roomScene.environment = makeEnvironment(roomR);
  const roomCam = new THREE.OrthographicCamera(0, DESIGN_W, 0, -DESIGN_H, -4000, 4000);

  const room = new THREE.Group();
  room.position.set(DESIGN_W / 2, -DESIGN_H / 2 - 20, 0);
  room.rotation.x = ROOM_PITCH * DEG;
  roomScene.add(room);

  const roomKey = keyLight(1.35);
  roomKey.castShadow = true;
  roomKey.shadow.mapSize.set(2048, 2048);
  Object.assign(roomKey.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: 10, far: 4000 });
  roomKey.shadow.bias = -0.0006;
  roomKey.shadow.normalBias = 0.6;
  roomKey.target.position.set(DESIGN_W / 2, -DESIGN_H / 2, 0);
  roomKey.position.copy(roomKey.target.position).addScaledVector(KEY_DIR, 1600);
  roomScene.add(roomKey, roomKey.target);


  // Wall: soft blue plaster
  const wallTex = canvasTexture("wall", 1400, 800, (g, w, h) => {
    paper(g, w, h, "#DCE6F5");
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "rgba(255,255,255,.18)"); gr.addColorStop(1, "rgba(20,35,79,.06)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(2600, 1500), std({ map: wallTex, roughness: 0.95 }));
  wall.position.set(0, 160, -180); wall.receiveShadow = true;
  room.add(wall);

  // Framed map of Savannah on the wall
  const mapTex = canvasTexture("map", 680, 880, (g, w, h) => {
    paper(g, w, h, "#FBF6EE");
    g.strokeStyle = "#D7E2F4"; g.lineWidth = 3;
    for (let x = 30; x < w; x += 46) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 18, h - 150); g.stroke(); }
    for (let y = 40; y < h - 150; y += 52) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y - 14); g.stroke(); }
    g.strokeStyle = C.sky; g.lineWidth = 9;
    g.beginPath(); g.moveTo(40, 160); g.lineTo(w - 40, 120); g.stroke();
    g.beginPath(); g.moveTo(220, 30); g.lineTo(260, h - 150); g.stroke();
    g.strokeStyle = "#8FB3EA"; g.lineWidth = 46; g.lineCap = "round";
    g.beginPath(); g.moveTo(-20, h - 250); g.bezierCurveTo(200, h - 330, 420, h - 200, w + 20, h - 300); g.stroke();
    pin(g, w * 0.55, h * 0.45, 120, C.navy, "#FBF6EE");
    g.fillStyle = C.navy; g.textAlign = "center";
    g.font = "900 64px Gabarito, sans-serif"; g.fillText("Savannah", w / 2, h - 70);
    g.font = "700 22px 'Instrument Sans', sans-serif"; if ("letterSpacing" in g) g.letterSpacing = "6px";
    g.fillText("GEORGIA · BOX NO. 01", w / 2, h - 34);
  });
  const frameMesh = new THREE.Mesh(new THREE.RoundedBoxGeometry(200, 252, 10, 2, 3), std({ color: srgb("#B98A5B"), roughness: 0.6 }));
  frameMesh.position.set(-330, 190, -172); frameMesh.castShadow = true;
  const print = new THREE.Mesh(new THREE.PlaneGeometry(172, 224), std({ map: mapTex, roughness: 0.9 }));
  print.position.set(-330, 190, -166.5);
  room.add(frameMesh, print);

  // Sideboard: oak top, navy body, brass knobs
  const oakTex = canvasTexture("oak", 1600, 320, (g, w, h) => {
    g.fillStyle = "#C99B6C"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const y = Math.random() * h, a = Math.random() * 0.12;
      g.strokeStyle = Math.random() < 0.5 ? `rgba(120,78,40,${a})` : `rgba(255,236,210,${a})`;
      g.lineWidth = 1 + Math.random() * 3;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 80) g.lineTo(x, y + Math.sin(x / 140 + i) * 6);
      g.stroke();
    }
  });
  oakTex.wrapS = oakTex.wrapT = THREE.RepeatWrapping;
  const top = new THREE.Mesh(new THREE.RoundedBoxGeometry(1260, 26, 252, 3, 5), std({ map: oakTex, roughness: 0.55 }));
  top.position.set(0, -113, -50); top.receiveShadow = true; top.castShadow = true;
  const body = new THREE.Mesh(new THREE.RoundedBoxGeometry(1210, 340, 232, 3, 8), std({ color: srgb("#1B2B60"), roughness: 0.5 }));
  body.position.set(0, -296, -58); body.receiveShadow = true;
  room.add(top, body);
  const grooveMat = std({ color: srgb("#0E1838"), roughness: 0.7 });
  const brass = std({ color: srgb("#D9A748"), metalness: 0.85, roughness: 0.32 });
  [-300, 0, 300].forEach((x) => {
    const gr = new THREE.Mesh(new THREE.BoxGeometry(4, 300, 2), grooveMat);
    gr.position.set(x, -300, 58.5); room.add(gr);
    [-1, 1].forEach((s) => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), brass);
      k.position.set(x + s * 24, -190, 64); k.castShadow = true; room.add(k);
    });
  });

  // Books, stacked
  [["#3F6FD1", 0, 4], ["#F3E3CC", 20, -3], [C.navy, 40, 6]].forEach(([hex, dy, rot], i) => {
    const b = new THREE.Mesh(new THREE.RoundedBoxGeometry(150 - i * 8, 19, 104 - i * 4, 2, 2.5), std({ color: srgb(hex), roughness: 0.75 }));
    b.position.set(-535, -90 + dy, -20); b.rotation.y = rot * DEG; b.castShadow = b.receiveShadow = true;
    room.add(b);
  });

  // Ceramic vase with two eucalyptus stems
  const vaseProfile = [[0, 0], [30, 0], [38, 10], [42, 42], [36, 82], [22, 108], [19, 126], [24, 134]].map(([r, y]) => new THREE.Vector2(r, y));
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vaseProfile, 64), std({ color: srgb("#F3EEE7"), roughness: 0.35 }));
  vase.position.set(530, -100, -30); vase.castShadow = vase.receiveShadow = true;
  room.add(vase);
  const stemMat = std({ color: srgb("#5E7A5A"), roughness: 0.7 });
  const leafMat = std({ color: srgb("#8DA889"), roughness: 0.65, side: THREE.DoubleSide });
  [[-1, 250], [1, 290]].forEach(([dir, len]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 120, 0), new THREE.Vector3(dir * 18, 180, 6),
      new THREE.Vector3(dir * 46, len - 40, 4), new THREE.Vector3(dir * 70, len, -4)]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 1.8, 8), stemMat);
    stem.position.copy(vase.position); stem.castShadow = true; room.add(stem);
    for (let i = 3; i < 12; i++) {
      const t = i / 12, p = curve.getPoint(t);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), leafMat);
      leaf.scale.set(13 - t * 5, 7 - t * 2.5, 2);
      leaf.position.copy(p).add(vase.position).add(new THREE.Vector3((i % 2 ? 10 : -10), 0, 0));
      leaf.rotation.z = (i % 2 ? -0.6 : 0.6); leaf.castShadow = true;
      room.add(leaf);
    }
  });

  function contactShadow(x, yaw, opacity) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(BOX.w * 1.18, BOX.d * 1.18),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = yaw * DEG;
    m.position.set(x, -99.4, -10);
    room.add(m);
    return m;
  }

  // Boxes already on the shelf
  SHELF.forEach(({ x, yaw, meta }) => {
    const b = makeBox(meta);
    b.position.set(x, -100 + BOX.h / 2, -10);
    b.rotation.y = yaw * DEG;
    room.add(b);
    contactShadow(x, yaw, 0.55);
  });
  const slotLocal = new THREE.Vector3(0, -100 + BOX.h / 2, -10);
  const slotShadow = contactShadow(0, CFG.yaw, 0);

  // Invisible stand-in for the falling box: only casts its shadow into the room
  const ghostRig = new THREE.Group();
  const ghost = new THREE.Mesh(boxGeometry(BOX), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  ghost.castShadow = true;
  ghostRig.add(ghost);
  roomScene.add(ghostRig);

  /* ==========================================================
     2. The overlay (falling box, balloons, promo box)
     ========================================================== */
  const zoneR = makeRenderer(zoneCanvas);
  const zoneScene = new THREE.Scene();
  zoneScene.environment = makeEnvironment(zoneR);
  const zoneCam = new THREE.OrthographicCamera(0, 1, 0, -1, -4000, 4000);
  const zoneKey = keyLight(1.35);
  zoneKey.position.copy(KEY_DIR).multiplyScalar(1000);
  zoneScene.add(zoneKey);

  const rig = new THREE.Group();
  const flyBox = makeBox(SAVANNAH);
  const balloons = makeBalloons();
  rig.add(flyBox, balloons);
  zoneScene.add(rig);

  const promoBox = makeBox(SAVANNAH);
  zoneScene.add(promoBox);

  /* ==========================================================
     Layout + per-frame update
     ========================================================== */
  let zoneRect = null;
  const rel = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - zoneRect.left, y: r.top - zoneRect.top, w: r.width, h: r.height };
  };

  // The overlay canvas reaches PAD px above the zone so balloons can float
  // past the top of the sky card onto the page (the sticky menu sits above it).
  const PAD = 160;
  function resize() {
    const w = zone.clientWidth, h = zone.offsetHeight;
    zoneR.setSize(w, h + PAD, true);
    zoneCanvas.style.top = -PAD + "px";
    zoneCam.right = w; zoneCam.top = PAD; zoneCam.bottom = -h; zoneCam.updateProjectionMatrix();
    roomR.setSize(sceneCanvas.clientWidth, sceneCanvas.clientHeight, false);
    roomDirty = true;
  }

  let p = null, roomDirty = true, lastP = -1;
  const slotWorld = new THREE.Vector3();

  function frame(now, snap) {
    const t = now / 1000;
    zoneRect = zone.getBoundingClientRect();
    const sc = rel(sceneCanvas);
    const k = DESIGN_W / sc.w;                       // scene units per CSS pixel

    // Where the Savannah slot lands on screen (zone pixels)
    room.updateMatrixWorld();
    slotWorld.copy(slotLocal).applyMatrix4(room.matrixWorld);
    const slot = { x: sc.x + slotWorld.x / k, y: sc.y - slotWorld.y / k, s: 1 / k };
    const a = rel(anchor);
    const start = { x: a.x + a.w / 2, y: a.y + a.h / 2, s: a.w / BOX.w };

    // Scroll progress: 0 at the top, 1 when the slot sits CFG.endAt down the screen
    let target = 1;
    if (!reduce) {
      const end = zoneRect.top + window.scrollY + slot.y - innerHeight * CFG.endAt;
      target = clamp(window.scrollY / Math.max(1, end));
    }
    if (p === null || snap || reduce) p = target;
    else { p += (target - p) * CFG.follow; if (Math.abs(target - p) < 0.0003) p = target; }

    const e = easeInOut(p), ex = easeOut(clamp(p * 1.15)), loose = 1 - e;
    const bob = reduce ? 0 : Math.sin(t * CFG.floatSpeed * 2) * CFG.float * loose;
    const roll = (reduce ? 0 : Math.sin(t * 1.3) * 2.2) * loose + Math.sin(p * Math.PI * 2.5) * CFG.roll * loose;
    const yaw = lerp(-14, CFG.yaw, e) + Math.sin(p * Math.PI * 2) * CFG.spin * loose;
    const pitch = lerp(CFG.pitchStart, ROOM_PITCH, e);

    rig.position.set(lerp(start.x, slot.x, ex), -(lerp(start.y + bob, slot.y, e)), 200);
    rig.scale.setScalar(lerp(start.s, slot.s, e));
    rig.rotation.z = -roll * DEG;
    flyBox.rotation.set(pitch * DEG, yaw * DEG, 0);

    const release = reduce ? 1 : clamp((p - CFG.releaseStart) / CFG.releaseLen);
    balloons.position.y = release * 1100;
    balloons.rotation.z = (Math.sin(t * 0.9) * 3 + roll * 0.4) * -DEG * (1 - release);
    balloons.visible = release < 1;
    balloons.userData.tick(t, reduce, 1 - 0.85 * clamp(p / (CFG.releaseStart + CFG.releaseLen)), 1 - release * release);
    if (!reduce) balloons.userData.sway.forEach((b) => {
      b.obj.position.y = b.base.y + Math.sin(t * 1.1 + b.ph) * 3.5;
      b.obj.rotation.z = Math.sin(t * 0.8 + b.ph) * 0.07;
      b.obj.rotation.x = Math.sin(t * 0.6 + b.ph * 1.3) * 0.05;
    });
    balloons.userData.mats.forEach((m) => { m.opacity = 1 - release * release; });

    // Promo card box: turns slowly, a little faster when you scroll
    const pa = rel(promoAnchor);
    promoBox.position.set(pa.x + pa.w / 2, -(pa.y + pa.h / 2) + (reduce ? 0 : Math.sin(t * 1.4) * 4), 0);
    promoBox.scale.setScalar(Math.min(pa.w, pa.h * 1.3) / (BOX.w * (innerWidth < 900 ? 1.6 : 1.12)));
    promoBox.rotation.set(16 * DEG, (-30 + (reduce ? 0 : t * 12) + window.scrollY * 0.12) * DEG, 0);

    zoneR.render(zoneScene, zoneCam);

    // Room: the falling box's shadow, and the contact shadow as it lands
    if (p !== lastP || roomDirty) {
      ghostRig.position.set((rig.position.x - sc.x) * k, (rig.position.y + sc.y) * k, slotWorld.z);
      ghostRig.scale.setScalar(rig.scale.x * k);
      ghostRig.rotation.z = rig.rotation.z;
      ghost.rotation.copy(flyBox.rotation);
      ghostRig.visible = p > 0.05;
      slotShadow.material.opacity = CFG.contactShadow * smooth(0.7, 1, e);
      slotShadow.rotation.z = CFG.yaw * DEG;
      roomR.render(roomScene, roomCam);
      lastP = p; roomDirty = false;
    }
  }

  function loop(now) {
    const r = zone.getBoundingClientRect();
    if (r.bottom > -100 && r.top < innerHeight + 100) frame(now, false);
    requestAnimationFrame(loop);
  }

  // The box-opening scene runs on its own: built only as it nears the viewport,
  // with its own frame loop, so it works on pages without the home hero and a
  // failure in it can never stop the falling box.
  function driveOpenScene() {
    const openZone = document.querySelector(".open-zone");
    if (!openZone) return;
    let os = null;
    const tick = (now) => {
      if (!os) return;
      const o = os.sec.getBoundingClientRect();
      if (o.bottom > -200 && o.top < innerHeight + 200) {
        try { os.render(now, false); }
        catch (err) { console.error("open scene frame failed:", err); os = null; return; }
      }
      requestAnimationFrame(tick);
    };
    const start = () => {
      try {
        os = initOpenScene();
        if (os) { os.render(performance.now(), true); requestAnimationFrame(tick); }
      } catch (err) {
        console.error("open scene failed:", err);
        os = null;
        openZone.classList.add("open-failed");
      }
    };
    if (!("IntersectionObserver" in window)) return start();
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      start();
    }, { rootMargin: "900px 0px" });      // a screen or so early, so it is ready on arrival
    io.observe(openZone);
  }

  /* ==========================================================
     "Open the box": the lid folds back, the city rises out of it,
     and the next months' boxes rain off the skyline. Scroll-driven,
     on its own canvas so the falling-box scene above is untouched.
     ========================================================== */
  function initOpenScene() {
    const sec = document.querySelector(".open-zone");
    const canvas = sec && sec.querySelector(".open-canvas");
    const stage = sec && sec.querySelector(".open-stage");
    const sticky = sec && sec.querySelector(".open-sticky");
    if (!canvas || !stage || !sticky) return null;
    // The page says which city's box this is (data-city etc. on .open-zone), so
    // the same scene serves the home page and every city page.
    const ds = sec.dataset;
    const META = ds.num ? { city: ds.name, state: ds.state, stateName: ds.statename, num: ds.num, accent: ds.accent, ink: ds.ink } : SAVANNAH;
    const SKYLINE = (window.MarlowbySkylines || {})[ds.city || "sav"];
    if (!SKYLINE) throw new Error("no skyline for " + (ds.city || "sav"));
    let ITEMS = [], STEPS = [];
    try { ITEMS = JSON.parse(ds.items || "[]"); STEPS = JSON.parse(ds.steps || "[]"); } catch (e) { /* plain scene */ }

    // Home page: the box first comes down from the sky (scroll 0..DROP), then is opened.
    const DROP = Number(ds.drop) || 0;
    const r = makeRenderer(canvas, { alpha: false });
    r.localClippingEnabled = true;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMappingExposure = 0.92;
    const scene = new THREE.Scene();
    const BG = srgb("#F3ECE1");
    scene.background = BG;
    scene.fog = new THREE.Fog(BG, 1700, 4200);       // the porch melts into the page
    scene.environment = makeEnvironment(r);
    const cam = new THREE.PerspectiveCamera(36, 1, 20, 12000);

    // Late-afternoon sun from the left, warm and low enough for a long shadow;
    // a cool sky fill; the room env for reflections
    const sun = new THREE.DirectionalLight(0xffe2bd, 2.1);
    // Same direction, three times further out. A directional light only uses
    // its direction to light the scene, so this changes nothing about how the
    // scene looks — but the shadow camera sits with it, and the balloons climb
    // 2600 units on release. From 1250 they ended up above the light, outside
    // the shadow camera altogether, and their shadows stopped dead.
    sun.position.set(-2700, 3750, 1260);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    // Wide enough that the edge of the shadow map falls outside the floor you
    // can see. At 760 it cut a straight line across the boards and clipped the
    // balloon shadows in mid-air.
    Object.assign(sun.shadow.camera, { left: -1500, right: 1500, top: 1500, bottom: -1500, near: 500, far: 9000 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.8;
    scene.add(sun, sun.target, new THREE.HemisphereLight(0xdfeaff, 0x6b4a2e, 0.32));

    // Sky: a gradient dome, plus a few soft clouds (only seen on the way down)
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: srgb("#9DBDEE") }, mid: { value: srgb("#D3E2F7") }, low: { value: BG } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 vP; void main(){ float h = vP.y; vec3 c = mix(low, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.75, h)); gl_FragColor = vec4(c, 1.0); }",
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), skyMat);
    scene.add(sky);
    const cloudTex = canvasTexture("cloud-soft", 256, 128, (g, w, h) => {
      [[0.3, 0.62, 0.26], [0.5, 0.5, 0.34], [0.7, 0.62, 0.24], [0.42, 0.68, 0.22], [0.6, 0.7, 0.2]].forEach(([x, y, rr]) => {
        const gr = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, rr * w);
        gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.6, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      });
    });
    if (DROP) [[-1500, 3300, -2600, 1300], [1400, 3900, -3000, 1600], [300, 2900, -2200, 900], [-600, 4300, -3400, 1800], [900, 3500, -2600, 1100]].forEach(([x, y, z, w]) => {
      const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, fog: false, depthWrite: false, transparent: true, opacity: 0.9 }));
      c.position.set(x, y, z); c.scale.set(w, w / 2, 1); scene.add(c);
    });

    /* ---- the table: oiled oak planks ---- */
    const oak = canvasTexture("table-oak", 1024, 1024, (g, w, h) => {
      const R = rng(42), planks = 5, pw = w / planks;
      for (let p = 0; p < planks; p++) {
        const tone = ["#8E7058", "#977A61", "#86684F", "#9B7F66", "#8A6B52"][p];   // weathered porch boards
        g.fillStyle = tone; g.fillRect(p * pw, 0, pw, h);
        for (let i = 0; i < 70; i++) {                 // grain
          const x0 = p * pw + R() * pw, a = 0.04 + R() * 0.1;
          g.strokeStyle = R() < 0.6 ? `rgba(60,40,24,${a * 1.3})` : `rgba(225,205,180,${a})`;
          g.lineWidth = 0.6 + R() * 2.2;
          g.beginPath(); g.moveTo(x0, 0);
          for (let y = 0; y <= h; y += 32) g.lineTo(x0 + Math.sin(y / (90 + i) + i) * (3 + R() * 2), y);
          g.stroke();
        }
        if (R() < 0.7) {                               // a knot or two
          const kx = p * pw + pw * (0.25 + R() * 0.5), ky = R() * h;
          for (let k = 0; k < 7; k++) {
            g.strokeStyle = `rgba(96,58,26,${0.16 - k * 0.018})`; g.lineWidth = 1.4;
            g.beginPath(); g.ellipse(kx, ky, 5 + k * 4, 14 + k * 9, 0, 0, Math.PI * 2); g.stroke();
          }
        }
        g.fillStyle = "rgba(28,18,10,.75)"; g.fillRect(p * pw, 0, 4, h);   // the gap between boards
        if (R() < 0.8) g.fillRect(p * pw, R() * h, pw, 2);                  // a butt joint
      }
    });
    oak.wrapS = oak.wrapT = THREE.RepeatWrapping;
    oak.repeat.set(6, 6);
    oak.repeat.set(7, 7);
    const table = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000),
      new THREE.MeshStandardMaterial({ map: oak, bumpMap: oak, bumpScale: 1.2, roughness: 0.78, envMapIntensity: 0.35 }));
    table.rotation.x = -Math.PI / 2; table.rotation.z = Math.PI / 2; table.receiveShadow = true;
    scene.add(table);
    // a coir doormat: the box is delivered to your door
    const coir = canvasTexture("coir", 1024, 640, (g, w, h) => {
      const R = rng(77);
      g.fillStyle = "#8C6236"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26000; i++) {
        const a = R();
        g.strokeStyle = a < 0.5 ? `rgba(60,36,14,${0.25 + a * 0.4})` : `rgba(214,170,110,${(a - 0.5) * 0.7})`;
        g.lineWidth = 1 + R() * 1.4; const x = R() * w, y = R() * h, l = 4 + R() * 9, ang = R() * Math.PI;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); g.stroke();
      }
      g.strokeStyle = "rgba(36,22,10,.55)"; g.lineWidth = 26; g.strokeRect(34, 34, w - 68, h - 68);
    });
    const mat0 = new THREE.MeshStandardMaterial({ color: srgb("#5E4126"), roughness: 1 });
    const doormat = new THREE.Mesh(new THREE.BoxGeometry(860, 16, 540),
      [mat0, mat0, new THREE.MeshStandardMaterial({ map: coir, bumpMap: coir, bumpScale: 2.2, roughness: 1, envMapIntensity: 0.2 }), mat0, mat0, mat0]);
    doormat.position.set(0, 8, 30); doormat.receiveShadow = true; doormat.castShadow = true;
    scene.add(doormat);
    /* ---- the front of the house: the box is left on the porch, by the door ----
       Painted lap siding, a navy panelled door with a glass light, white trim,
       a stone sill, a lantern either side and a boxwood in a clay pot.
       Units are millimetres, like the carton. */
    const house = new THREE.Group();
    {
      const WALL_Z = -300, WALL_H = 2700, WALL_W = 7000;
      const siding = canvasTexture("siding", 512, 1024, (g, w, h) => {
        const R = rng(61), rows = 8, bh = h / rows;
        for (let i = 0; i < rows; i++) {
          const y = i * bh;
          g.fillStyle = "#ECE6DA"; g.fillRect(0, y, w, bh);
          const sh = g.createLinearGradient(0, y, 0, y + bh);        // each board sits proud of the one under it
          sh.addColorStop(0, "rgba(255,255,255,.35)"); sh.addColorStop(0.75, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(70,55,35,.18)");
          g.fillStyle = sh; g.fillRect(0, y, w, bh);
          g.fillStyle = "rgba(60,45,28,.55)"; g.fillRect(0, y + bh - 3, w, 3);   // the drip line
          for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(120,100,70,${R() * 0.05})`; g.fillRect(R() * w, y + R() * bh, 20 + R() * 120, 1); }
        }
      });
      siding.wrapS = siding.wrapT = THREE.RepeatWrapping;
      siding.repeat.set(WALL_W / 1400, WALL_H / 1040);              // boards about 130 mm to the weather
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(WALL_W, WALL_H), std({ map: siding, bumpMap: siding, bumpScale: 1.4, roughness: 0.86 }));
      wall.position.set(0, WALL_H / 2, WALL_Z);
      house.add(wall);

      const trim = std({ color: srgb("#F7F3EA"), roughness: 0.62 });
      const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); house.add(b); return b; };
      box(WALL_W, 170, 22, trim, 0, 85, WALL_Z + 11);                // baseboard along the porch floor
      // the eave: fascia and a short shingled overhang, with sky above it
      box(WALL_W, 190, 40, trim, 0, WALL_H - 95, WALL_Z + 150);
      box(WALL_W, 26, 300, trim, 0, WALL_H - 190, WALL_Z + 150);
      const roof = box(WALL_W, 30, 520, std({ color: srgb("#4A4642"), roughness: 0.92 }), 0, WALL_H + 40, WALL_Z + 120);
      roof.rotation.x = 0.32;

      // door opening: trim casing, head with a cap, stone sill
      const DW = 920, DH = 2080, DX = 0;
      box(110, DH + 60, 30, trim, DX - DW / 2 - 55, (DH + 60) / 2, WALL_Z + 15);
      box(110, DH + 60, 30, trim, DX + DW / 2 + 55, (DH + 60) / 2, WALL_Z + 15);
      box(DW + 260, 150, 34, trim, DX, DH + 60 + 75, WALL_Z + 17);
      box(DW + 300, 26, 60, trim, DX, DH + 60 + 163, WALL_Z + 30);
      box(DW + 360, 34, 70, std({ color: srgb("#B9B1A4"), roughness: 0.9 }), DX, 17, WALL_Z + 35);

      // the door: navy enamel, four raised panels under a six-light window
      const navy = std({ color: srgb("#1E2C55"), roughness: 0.34, envMapIntensity: 0.9 });
      const door = new THREE.Group();
      door.position.set(DX, 34, WALL_Z + 6);
      house.add(door);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(DW, DH - 34, 44), navy); slab.position.set(0, (DH - 34) / 2, 0); door.add(slab);
      const panel = (w, h, x, y) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 10), navy); p.position.set(x, y, 26); door.add(p);
        const f = new THREE.Mesh(new THREE.BoxGeometry(w + 36, h + 36, 4), std({ color: srgb("#182448"), roughness: 0.4 })); f.position.set(x, y, 23); door.add(f);
      };
      [[-200, 380], [200, 380], [-200, 900], [200, 900]].forEach(([x, y]) => panel(300, y < 500 ? 400 : 420, x, y));
      const glass = new THREE.MeshPhysicalMaterial({ color: srgb("#2A3340"), roughness: 0.06, metalness: 0.1, clearcoat: 1, envMapIntensity: 1.4 });
      const win = new THREE.Mesh(new THREE.BoxGeometry(700, 560, 6), glass); win.position.set(0, 1560, 22); door.add(win);
      [-117, 117].forEach((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(22, 560, 16), navy); m.position.set(x, 1560, 26); door.add(m); });
      { const m = new THREE.Mesh(new THREE.BoxGeometry(700, 22, 16), navy); m.position.set(0, 1560, 26); door.add(m); }
      const brass = std({ color: srgb("#C8A15A"), metalness: 1, roughness: 0.28, envMapIntensity: 1.2 });
      const knob = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), brass); knob.position.set(360, 1000, 60); door.add(knob);
      const rose = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 10, 24), brass); rose.rotation.x = Math.PI / 2; rose.position.set(360, 1000, 30); door.add(rose);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(300, 70, 10), brass); slot.position.set(0, 1150, 28); door.add(slot);
      const kick = new THREE.Mesh(new THREE.BoxGeometry(DW - 80, 100, 4), brass); kick.position.set(0, 62, 24); door.add(kick);

      // the house number, in brass, on the right-hand casing
      const numTex = canvasTexture("house-number", 128, 256, (g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 220px Gabarito, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1", w / 2, h * 0.56);
      });
      const num = new THREE.Mesh(new THREE.PlaneGeometry(70, 140), new THREE.MeshStandardMaterial({ color: srgb("#C8A15A"), metalness: 1, roughness: 0.3, alphaMap: numTex, transparent: true, envMapIntensity: 1.2 }));
      num.position.set(DX + DW / 2 + 55, 1700, WALL_Z + 32); house.add(num);

      // a black lantern either side, lit
      const iron = std({ color: srgb("#1C1C1E"), roughness: 0.5, metalness: 0.4 });
      const warm = new THREE.MeshBasicMaterial({ color: srgb("#FFD9A0") });
      [-1, 1].forEach((s) => {
        const L = new THREE.Group(); L.position.set(s * 780, 1560, WALL_Z); house.add(L);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(30, 30, 150), iron); arm.position.set(0, 120, 75); L.add(arm);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(125, 80, 4), iron); cap.rotation.y = Math.PI / 4; cap.position.set(0, 175, 170); L.add(cap);
        const base = new THREE.Mesh(new THREE.BoxGeometry(140, 24, 140), iron); base.position.set(0, -110, 170); L.add(base);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(110, 230, 110), new THREE.MeshPhysicalMaterial({ color: srgb("#FFE7BE"), emissive: srgb("#FFB55C"), emissiveIntensity: 0.9, roughness: 0.2, transparent: true, opacity: 0.9 }));
        lamp.position.set(0, 20, 170); L.add(lamp);
        [[-60, -60], [60, -60], [-60, 60], [60, 60]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(12, 250, 12), iron); p.position.set(x, 20, 170 + z); L.add(p); });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(22, 12, 8), warm); bulb.position.set(0, 30, 170); L.add(bulb);
        const glow = new THREE.PointLight(0xffb866, 0.5, 900, 2); glow.position.set(0, 20, 260); L.add(glow);
      });

      // a boxwood in a clay pot either side of the door
      const clay = std({ color: srgb("#B4643F"), roughness: 0.88 });
      const potGeo = new THREE.LatheGeometry([[0, 0], [118, 0], [124, 10], [150, 300], [168, 304], [170, 350], [150, 352], [140, 320], [0, 320]].map(([x, y]) => new THREE.Vector2(x, y)), 40);
      const leafy = (() => {
        const g = new THREE.SphereGeometry(185, 64, 48), p = g.attributes.position, v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {        // a clipped boxwood: round, a little lumpy, never spiky
          v.fromBufferAttribute(p, i);
          const n = Math.sin(v.x * 0.031) * Math.sin(v.y * 0.027 + 1) * Math.sin(v.z * 0.034 + 2) + 0.5 * Math.sin(v.x * 0.07 + v.z * 0.05);
          v.multiplyScalar(1 + n * 0.035);
          p.setXYZ(i, v.x, v.y * 0.9, v.z);
        }
        g.computeVertexNormals(); return g;
      })();
      const leafTex = canvasTexture("boxwood", 512, 512, (g, w, h) => {
        const R = rng(89); g.fillStyle = "#3E5B31"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 9000; i++) {
          const a = R(); g.fillStyle = a < 0.45 ? `rgba(20,40,16,${0.25 + R() * 0.35})` : a < 0.85 ? `rgba(98,132,70,${0.25 + R() * 0.4})` : `rgba(160,190,110,${0.3 + R() * 0.3})`;
          g.beginPath(); g.ellipse(R() * w, R() * h, 2 + R() * 3, 1 + R() * 1.6, R() * 3.2, 0, 7); g.fill();
        }
      });
      leafTex.wrapS = leafTex.wrapT = THREE.RepeatWrapping; leafTex.repeat.set(3, 2);
      const leaves = std({ map: leafTex, bumpMap: leafTex, bumpScale: 3, roughness: 0.96 });
      [-1, 1].forEach((s) => {
        const pot = new THREE.Mesh(potGeo, clay); pot.position.set(s * 900, 0, WALL_Z + 230); house.add(pot);
        const ball = new THREE.Mesh(leafy, leaves); ball.position.set(s * 900, 350 + 150, WALL_Z + 230); ball.rotation.y = s; house.add(ball);
      });

      house.traverse((m) => { if (m.isMesh) { m.castShadow = m !== wall; m.receiveShadow = true; } });
    }
    // drawn a little under life size, so the balloon is not dwarfed by the door;
    // the wall stays just behind the mat
    house.scale.setScalar(0.72);
    // Always there, from the sky shot to the end.
    const houseMats = [];
    house.traverse((m) => { if (m.isMesh && !houseMats.includes(m.material)) { houseMats.push(m.material); m.material.userData.op = m.material.opacity; } });
    let houseFade = -1;
    function setHouse(a) {
      if (Math.abs(a - houseFade) < 0.003) return;
      houseFade = a;
      house.visible = a > 0.002;
      houseMats.forEach((m) => {
        const t = a < 0.999 || m.userData.op < 1;
        if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
        m.opacity = m.userData.op * a; m.depthWrite = a > 0.6;
      });
    }
    house.position.z = -300 * (1 - 0.72);
    scene.add(house);
    const MAT = 16;                                     // the box stands on the mat

    /* ---- the carton (mm): an ordinary regular slotted container ---- */
    const W = 340, D = 250, H = 200, T = 4;
    const PS = 3;                                       // texture px per mm
    const dims = { w: W, h: H, d: D };
    const flute = canvasTexture("flute-edge", 256, 32, (g, w, h) => {
      g.fillStyle = "#7E5A36"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#A9804F"; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
      g.strokeStyle = "#97704A"; g.lineWidth = 2.4; g.beginPath();
      for (let x = 0; x <= w; x += 2) { const y = h / 2 + Math.sin((x / w) * Math.PI * 8) * (h / 2 - 7); if (x) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
    });
    flute.wrapS = THREE.RepeatWrapping;
    const edge = (len) => { const t = flute.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(Math.max(1, len / 30), 1); return std({ map: t, roughness: 0.95 }); };
    const tex = (key, w, h, draw) => canvasTexture(`open-${META.num}-${key}`, w * PS, h * PS, draw);
    const mat = (t) => kraftMat(t);
    const inside = (key, w, h, ao, extra) => mat(tex(key, w, h, (g, cw, ch) => {
      kraft(g, cw, ch, KRAFT_IN, { ao, edges: false });
      if (extra) extra(g, cw, ch);
    }));

    // The outside of this carton says nothing about which city is in it: the
    // whole scene is built around not knowing until the skyline comes up.
    const ANON = { num: META.num, accent: META.accent, ink: META.ink, city: "", state: "" };

    const carton = new THREE.Group();
    carton.position.y = 16;
    scene.add(carton);
    const outFront = mat(tex("front", W, H, (g, w, h) => { kraft(g, w, h); ink(g, w, h, (x) => {
      const size = Math.min(w * 0.17, h * 0.27);
      wordmark(x, w / 2, h * 0.52, size, C.navy, "#ffffff");
      x.textAlign = "center"; spaced(x, "A NEW U.S. CITY, EVERY MONTH", w / 2, h * 0.52 + size * 0.5, size * 0.15, 800, 0.2);
      x.textAlign = "right"; spaced(x, `NO. ${META.num}`, w * 0.93, h * 0.9, size * 0.24, 900, 0.1);
    }); }));
    const outBack = mat(tex("back", W, H, (g, w, h) => { kraft(g, w, h); ink(g, w, h, (x) => {
      x.textAlign = "center"; spaced(x, "KEEP IT. THEY STACK.", w / 2, h * 0.5, h * 0.08, 900, 0.14, "Gabarito");
    }, 0.85); }));
    const outSide = mat(tex("side", D, H, (g, w, h) => {
      kraft(g, w, h);
      const tw = W * 0.16 * PS; tape(g, w / 2 - tw / 2, -4, tw, h * 0.3, true);
    }));
    // A thin, two-sided paper sticker lifts from the box and floats to the
    // camera center. The city name is printed on its reverse; no photo is used.
    const stickerRadius = Math.min(D, H) * 0.24, stickerDepth = 2.4;
    const stickerFrontTex = canvasTexture("travel-sticker-number-" + META.num, 512, 512, (g, w, h) => {
      g.fillStyle = META.accent || C.amber; g.fillRect(0,0,w,h);
      g.strokeStyle = "rgba(20,35,79,.4)"; g.lineWidth = 10; g.beginPath(); g.arc(w/2,h/2,w*.43,0,Math.PI*2); g.stroke();
      g.fillStyle = META.ink || C.navy; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "700 31px 'Instrument Sans', sans-serif"; g.fillText("CITY NO.",w/2,h*.35);
      g.font = "800 150px Gabarito, sans-serif"; g.fillText(String(META.num).padStart(2,"0"),w/2,h*.59);
      g.font = "700 23px 'Instrument Sans', sans-serif"; g.fillText("MARLOWBY",w/2,h*.81);
    });
    const stickerBackTex = canvasTexture("travel-sticker-city-" + META.num, 512, 512, (g, w, h) => {
      g.fillStyle = "#F7F3EB"; g.fillRect(0,0,w,h);
      g.strokeStyle = "#243A78"; g.lineWidth = 12; g.beginPath(); g.arc(w/2,h/2,w*.43,0,Math.PI*2); g.stroke();
      g.fillStyle = "#243A78"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "800 54px Gabarito, sans-serif"; g.fillText(META.city || "A NEW CITY",w/2,h*.46,w*.8);
      g.font = "700 39px 'Instrument Sans', sans-serif"; g.fillText(META.stateName || META.state || "",w/2,h*.62,w*.8);
      g.font = "600 22px 'Instrument Sans', sans-serif"; g.fillText("A CITY TO DISCOVER",w/2,h*.77,w*.78);
    });
    const stickerEdgeMat = new THREE.MeshStandardMaterial({ color:0xe2d5bb, roughness:.88 });
    const stickerFrontMat = new THREE.MeshStandardMaterial({ map:stickerFrontTex, roughness:.82, side:THREE.DoubleSide });
    const stickerBackMat = new THREE.MeshStandardMaterial({ map:stickerBackTex, roughness:.86, side:THREE.DoubleSide });
    const stickerGlimmerMat = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide,
      uniforms:{uProgress:{value:-1},uStrength:{value:0}},
      vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"uniform float uProgress; uniform float uStrength; varying vec2 vUv; void main(){float d=(vUv.x-uProgress)*8.0;float a=exp(-d*d)*uStrength;gl_FragColor=vec4(vec3(1.0),a);}"
    });
    const stickerGroup = new THREE.Group();
    const stickerEdge = new THREE.Mesh(new THREE.CylinderGeometry(stickerRadius,stickerRadius,stickerDepth,64,1,true),stickerEdgeMat);
    stickerEdge.rotation.x = Math.PI/2; stickerEdge.castShadow = true; stickerGroup.add(stickerEdge);
    const stickerFront = new THREE.Mesh(new THREE.CircleGeometry(stickerRadius-.5,64),stickerFrontMat);
    stickerFront.position.z = stickerDepth/2+.2; stickerFront.castShadow = true; stickerGroup.add(stickerFront);
    const stickerBack = new THREE.Mesh(new THREE.CircleGeometry(stickerRadius-.5,64),stickerBackMat);
    stickerBack.position.z = -stickerDepth/2-.2; stickerBack.rotation.y = Math.PI; stickerBack.castShadow = true; stickerGroup.add(stickerBack);
    const stickerGlimmer = new THREE.Mesh(new THREE.CircleGeometry(stickerRadius*.92,56),stickerGlimmerMat);
    stickerGlimmer.rotation.y = Math.PI; stickerGlimmer.position.z = -stickerDepth/2-.45;
    stickerGroup.add(stickerGlimmer);
    scene.add(stickerGroup);
    const inWall = (len, key) => inside(key, len, H, 0.32);
    const wallZ = (z, outer) => {                     // front / back walls
      const m = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [edge(H), edge(H), edge(W), edge(W),
        z > 0 ? outer : inWall(W, "in-b"), z > 0 ? inWall(W, "in-f") : outer]);
      m.position.set(0, H / 2, z); m.castShadow = m.receiveShadow = true; carton.add(m);
    };
    const wallX = (x, outer) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(T, H, D - 2 * T), [x > 0 ? outer : inWall(D, "in-r"), x > 0 ? inWall(D, "in-l") : outer,
        edge(D), edge(D), edge(H), edge(H)]);
      m.position.set(x, H / 2, 0); m.castShadow = m.receiveShadow = true; carton.add(m);
    };
    wallZ(D / 2 - T / 2, outFront); wallZ(-D / 2 + T / 2, outBack);
    wallX(W / 2 - T / 2, outSide); wallX(-W / 2 + T / 2, outSide);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W - 2 * T, T, D - 2 * T), inside("floor", W, D, 0.25));
    floor.position.y = T / 2; floor.receiveShadow = true; carton.add(floor);
    // soft contact shadow under the carton
    const cs = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.5, D * 1.6), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.55, depthWrite: false }));
    cs.rotation.x = -Math.PI / 2; cs.position.y = MAT + 0.6; scene.add(cs);

    // Top: two long flaps over two short ones. The tape and the label are
    // drawn once across the whole lid; each long flap shows its own half.
    const lid = tex("lid", W, D, (g, w, h) => {
      kraft(g, w, h, KRAFT, { fluteDir: "h" });
      g.fillStyle = "rgba(60,36,14,.4)"; g.fillRect(0, h / 2 - 1, w, 2);
      const tw = W * 0.16 * PS; tape(g, -4, h / 2 - tw / 2, w + 8, tw, false);
      shipLabel(g, w * 0.56, h * 0.62, w * 0.34, w * 0.34 * 0.62, ANON, -0.035);
      ink(g, w, h, (x) => { x.textAlign = "left"; spaced(x, "LOCAL GOODS · HANDLE WITH CARE", w * 0.06, h * 0.15, h * 0.045, 800, 0.18); }, 0.8);
    });
    const half = (top) => { const t = lid.clone(); t.needsUpdate = true; t.repeat.set(1, 0.5); t.offset.set(0, top ? 0.5 : 0); return mat(t); };
    const L = D / 2 - 1;                                // long flap reach
    const flapInner = (key, msg) => inside(key, W, L, 0, msg && ((g, w, h) => ink(g, w, h, (x) => {
      x.textAlign = "center"; x.textBaseline = "middle";
      x.font = `900 ${h * 0.2}px Gabarito, sans-serif`; if ("letterSpacing" in x) x.letterSpacing = `${-h * 0.006}px`;
      x.fillText(msg[0], w / 2, h * 0.44);
      spaced(x, msg[1], w / 2, h * 0.7, h * 0.07, 800, 0.2);
    }, 0.9)));
    const flaps = [];
    const mkFlap = (len, wid, axis, sign, pos, y, topMat, botMat) => {
      const pivot = new THREE.Group();
      pivot.position.set(pos[0], y, pos[1]);
      const geo = axis === "z" ? new THREE.BoxGeometry(wid, T, len) : new THREE.BoxGeometry(len, T, wid);
      const mats = axis === "z" ? [edge(len), edge(len), topMat, botMat, edge(wid), edge(wid)] : [edge(wid), edge(wid), topMat, botMat, edge(len), edge(len)];
      const panel = new THREE.Mesh(geo, mats);
      panel.castShadow = panel.receiveShadow = true;
      // each flap reaches INWARD from its hinge, so at rest they close the box
      panel.position.set(axis === "x" ? (-sign * len) / 2 : 0, 0, axis === "z" ? (-sign * len) / 2 : 0);
      pivot.add(panel);
      pivot.userData = { axis, sign };
      carton.add(pivot);
      flaps.push(pivot);
      return pivot;
    };
    const fFront = mkFlap(L, W, "z", 1, [0, D / 2 - T / 2], H + T * 1.5, half(false),
      flapInner("fi-f", ["Open me.", `BOX NO. ${META.num}`]));
    const fBack = mkFlap(L, W, "z", -1, [0, -D / 2 + T / 2], H + T * 1.5, half(true),
      flapInner("fi-b", ["Made by local shops.", "EVERY MAKER IS NAMED INSIDE"]));
    const shortTop = inside("short", D, W / 2, 0);
    const fLeft = mkFlap(W / 2 - 2, D - 2 * T, "x", -1, [-W / 2 + T / 2, 0], H + T / 2, shortTop, shortTop);
    const fRight = mkFlap(W / 2 - 2, D - 2 * T, "x", 1, [W / 2 - T / 2, 0], H + T / 2, shortTop, shortTop);

    /* ---- the box cutter and the slit it leaves in the tape ---- */
    const cutter = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.RoundedBoxGeometry(96, 15, 24, 3, 6), new THREE.MeshPhysicalMaterial({ color: srgb(C.amber), roughness: 0.42, clearcoat: 0.4 }));
    const grip = new THREE.Mesh(new THREE.RoundedBoxGeometry(58, 16, 25, 2, 5), std({ color: srgb("#2A2D35"), roughness: 0.85 }));
    grip.position.x = -14;
    const bladeShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(26, 0), new THREE.Vector2(16, -12), new THREE.Vector2(0, -12)]);
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.8, bevelEnabled: false }), std({ color: srgb("#C9CED6"), metalness: 1, roughness: 0.22 }));
    blade.position.set(46, 4, -0.4);
    [handle, grip, blade].forEach((m) => { m.castShadow = true; cutter.add(m); });
    cutter.rotation.set(0, 0, -0.5);
    carton.add(cutter);
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.6), new THREE.MeshBasicMaterial({ color: 0x24180e }));
    slit.rotation.x = -Math.PI / 2; slit.position.set(-W / 2, H + T * 2 + 0.25, 0);
    carton.add(slit);

    /* ---- inside: crinkle-paper fill, two sheets of tissue, a seal ---- */
    const IN_W = W - 2 * T, IN_D = D - 2 * T;
    const crinkleGeo = new THREE.PlaneGeometry(30, 2.6, 10, 1);
    { const p = crinkleGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 0.9) * 1.6); crinkleGeo.computeVertexNormals(); }
    const CRINKLE = 1300;
    const crinkle = new THREE.InstancedMesh(crinkleGeo, std({ roughness: 0.78, side: THREE.DoubleSide }), CRINKLE);
    { const R = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
      const tones = ["#E8CFA6", "#D9B98A", "#F1E4CC", "#CFA877", "#E8CFA6", "#F7B731"];
      for (let i = 0; i < CRINKLE; i++) {
        const y = T + 8 + Math.pow(R(), 0.45) * 118;
        e.set(R() * Math.PI, R() * Math.PI, R() * Math.PI); q.setFromEuler(e);
        m4.compose(new THREE.Vector3((R() - 0.5) * (IN_W - 16), y, (R() - 0.5) * (IN_D - 16)), q, new THREE.Vector3(1, 1, 1));
        crinkle.setMatrixAt(i, m4);
        crinkle.setColorAt(i, col.set(tones[Math.floor(R() * tones.length)]).convertSRGBToLinear());
      }
    }
    crinkle.castShadow = true; crinkle.receiveShadow = true;
    carton.add(crinkle);

    const tissueTex = canvasTexture("tissue", 512, 512, (g, w, h) => {
      g.fillStyle = "#F6F1E8"; g.fillRect(0, 0, w, h);
      const R = rng(5);
      for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(160,140,110,${R() * 0.07})`; g.lineWidth = 0.6 + R(); g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 120, y + (R() - 0.5) * 120); g.stroke(); }
    });
    const tissueMat = new THREE.MeshStandardMaterial({ map: tissueTex, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.94 });
    const TY = H - 14;                                  // tissue level, just under the flaps
    const tissue = [-1, 1].map((sgn) => {
      const tw = IN_W / 2 + 14, td = IN_D + 26;
      const g = new THREE.PlaneGeometry(tw, td, 28, 28);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {               // crumple
        const x = p.getX(i), y = p.getY(i);
        const z = Math.sin(x * 0.07 + y * 0.03) * 2.4 + Math.sin(x * 0.19 - y * 0.11 + sgn) * 1.3 + Math.sin(y * 0.23) * 0.9
          + Math.max(0, Math.abs(y) - IN_D / 2) * 0.8;   // the overhang creases up the walls
        p.setZ(i, z);
      }
      g.computeVertexNormals();
      const sheet = new THREE.Mesh(g, tissueMat);
      sheet.rotation.x = -Math.PI / 2;
      sheet.position.x = (-sgn * tw) / 2;               // reaches inward from its wall
      sheet.receiveShadow = true; sheet.castShadow = true;
      const pivot = new THREE.Group();
      const px = sgn * (IN_W / 2 - 2), py = TY + (sgn > 0 ? 1.2 : 0);
      pivot.position.set(px, py, 0);
      pivot.add(sheet);
      // The hinge starts down on the fill, which is 14 below the rim and 2
      // inside the wall. Folding 158 degrees from there drags the sheet
      // straight through the carton, so the hinge rides up to the top edge of
      // the wall as it goes and the tissue drapes over it instead.
      pivot.userData = { sign: sgn, x0: px, y0: py, x1: sgn * (W / 2 - T / 2), y1: H + 1 };
      carton.add(pivot);
      return pivot;
    });
    const seal = new THREE.Mesh(new THREE.CircleGeometry(19, 40), new THREE.MeshPhysicalMaterial({
      map: canvasTexture(`seal-${META.num}`, 256, 256, (g, w, h) => {
        g.fillStyle = C.amber; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); g.fill();
        pin(g, w / 2, h * 0.66, w * 0.62, C.navy, C.amber);
      }), roughness: 0.35, clearcoat: 0.5 }));
    // sits where the two sheets meet; it stays on the right-hand sheet when they part
    seal.rotation.x = -Math.PI / 2; seal.position.set(-(IN_W / 2 - 2), 4.2, 0);
    tissue[1].add(seal);

    /* ---- the goods ----
       Each one is modelled on the real object: glass has a wall and a base,
       contents sit inside it, paper has grain and folds, and every label is a
       small printed design with the details a real maker would print. */
    const SERIF = "'Gabarito', system-ui, sans-serif";
    const label = (key, w, h, draw) => canvasTexture(`lbl-${key}`, w, h, draw);
    const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
    const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
    // grain for bump maps: fine speckle, a few fibres
    const grain = (key, w, h, amt = 0.5, streak = false) => canvasTexture(`grain-${key}`, w, h, (g, cw, ch) => {
      g.fillStyle = "#808080"; g.fillRect(0, 0, cw, ch);
      const R = rng(cw * 7 + ch);
      for (let i = 0; i < (cw * ch) / 6; i++) {
        const v = 128 + (R() - 0.5) * 255 * amt;
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(R() * cw, R() * ch, streak ? 2 + R() * 14 : 1.5, streak ? 1 : 1.5);
      }
    });
    const glass = (hex, op = 0.3, extra) => new THREE.MeshPhysicalMaterial(Object.assign({
      color: srgb(hex), roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, reflectivity: 0.6,
      transparent: true, opacity: op, envMapIntensity: 1.8, depthWrite: false }, extra));
    // printed paper label material (uncoated stock: matte, slight grain)
    const printed = (map, key, rough = 0.82) => std({ map, roughness: rough, bumpMap: grain(key, 256, 256, 0.35), bumpScale: 0.15, envMapIntensity: 0.6 });
    // a thin border, inset, like a letterpress label
    const frame = (g, w, h, inset, color, lw = 2, double = false) => {
      g.strokeStyle = color; g.lineWidth = lw;
      g.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
      if (double) { g.lineWidth = lw * 0.5; g.strokeRect(inset + lw * 3, inset + lw * 3, w - (inset + lw * 3) * 2, h - (inset + lw * 3) * 2); }
    };
    const serif = (g, text, x, y, size, color, italic = false) => {
      g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "alphabetic";
      g.font = `700 ${size}px ${SERIF}`; g.fillText(text, x, y);
    };
    const small = (g, text, x, y, size, color, track = 0.18, weight = 700) => {
      g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "alphabetic";
      spaced(g, text, x, y, size, weight, track);
    };
    const rule = (g, x0, x1, y, color, lw = 1.5) => { g.strokeStyle = color; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); };
    // a curved label wrapped on part of a cylinder (theta: arc it covers)
    const wrapLabel = (r, h, theta, mat) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true, -theta / 2, theta), mat);
    // lumpy, noise-displaced shape (candy, pecans)
    const lumpy = (rad, sy, seed, amt = 0.16) => {
      const geo = new THREE.SphereGeometry(rad, 20, 14);
      const p = geo.attributes.position, R = rng(seed), v = new THREE.Vector3();
      const k = [R() * 6, R() * 6, R() * 6];
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const n = Math.sin(v.x * 0.35 + k[0]) * Math.sin(v.z * 0.4 + k[1]) + Math.sin(v.y * 0.6 + v.x * 0.2 + k[2]) * 0.6;
        v.multiplyScalar(1 + n * amt + (R() - 0.5) * amt * 0.5);
        v.y *= sy;
        if (v.y < -rad * sy * 0.55) v.y = -rad * sy * 0.55 - (v.y + rad * sy * 0.55) * 0.15;  // flat bottom where it set on the tray
        p.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      return geo;
    };

    const MAKERS = {
      // Benne praline jar: a squat glass jar of pecan pralines, gold screw lid
      // under a pinked kraft topper tied with twine
      praline() {
        const g = new THREE.Group();
        const jar = [[0, 0.6], [26, 0], [32, 1.2], [35, 5], [36, 12], [36, 60], [35, 66], [31, 71], [29, 73], [29, 80]];
        g.add(new THREE.Mesh(lathe(jar), glass("#EEF2EE", 0.28)));
        g.add(new THREE.Mesh(lathe([[0, 3.2], [28, 3.2], [33, 6], [33.6, 12], [33.6, 60], [32, 66], [27, 71], [27, 80]]), glass("#E3EBE6", 0.16, { side: THREE.BackSide })));
        // pralines: caramel discs studded with pecans, sugar-crusted
        const candyTex = canvasTexture("praline-skin", 256, 256, (c, w, h) => {
          c.fillStyle = "#B87A3A"; c.fillRect(0, 0, w, h);
          const R = rng(11);
          for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${90 + R() * 40},${45 + R() * 20},${15},${0.35 + R() * 0.4})`; c.beginPath(); c.ellipse(R() * w, R() * h, 6 + R() * 12, 3 + R() * 5, R() * 3, 0, 7); c.fill(); }  // pecan bits
          for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(250,226,180,${R() * 0.5})`; c.fillRect(R() * w, R() * h, 1.5, 1.5); }  // sugar
        });
        const candy = new THREE.MeshPhysicalMaterial({ map: candyTex, bumpMap: candyTex, bumpScale: 1.4, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.5 });
        const R = rng(5), topG = new THREE.Group(), lidG = new THREE.Group();
        g.add(topG, lidG);
        const spots = [[0, 0], [17, 6], [-15, 10], [5, -17], [-8, 16], [16, -12], [-17, -8]];
        for (let layer = 0; layer < 4; layer++) {
          spots.forEach(([x, z], j) => {
            if (layer === 3 && j > 3) return;
            const m = new THREE.Mesh(lumpy(13 + R() * 2, 0.42, layer * 17 + j + 3), candy);
            const a = layer * 0.9;
            m.position.set(x * Math.cos(a) - z * Math.sin(a), 9 + layer * 13 + R() * 2, x * Math.sin(a) + z * Math.cos(a));
            m.rotation.set((R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.5);
            (layer === 3 ? topG : g).add(m);
          });
        }
        // ribbed gold lid
        const lid = [[0, 90], [27, 90], [30, 89], [31, 87.5]];
        for (let y = 87; y > 77; y -= 1.25) lid.push([31.6, y], [31, y - 0.62]);
        lid.push([31.2, 76.5], [29, 76.5]);
        lidG.add(new THREE.Mesh(lathe(lid, 64), new THREE.MeshPhysicalMaterial({ color: srgb("#C79A4B"), metalness: 0.9, roughness: 0.32, clearcoat: 0.4, envMapIntensity: 1.2 })));
        // kraft topper with pinked edge, draped over the lid
        const top = [[0, 90.8], [26, 90.8], [31.5, 89], [33.4, 85], [34.4, 80], [35.6, 76]];
        const topper = new THREE.Mesh(lathe(top, 72), kraftMat(canvasTexture("topper", 256, 256, (c, w, h) => kraft(c, w, h, "#C69C6A", { flute: 0 })), { side: THREE.DoubleSide }));
        const p = topper.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) if (p.getY(i) < 77) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) + (Math.abs(((a * 24 / Math.PI) % 2 + 2) % 2 - 1)) * 2.2); }
        lidG.add(topper);
        const twine = new THREE.Mesh(new THREE.TorusGeometry(33.9, 0.8, 6, 72), std({ color: srgb("#D8C7A4"), roughness: 1 }));
        twine.rotation.x = Math.PI / 2; twine.position.y = 82; lidG.add(twine);
        // label
        const tex = label("praline", 760, 300, (c, w, h) => {
          paper(c, w, h, "#F7F0E2");
          frame(c, w, h, 14, "#1F2D52", 3, true);
          small(c, "TYBEE SUGARWORKS", w / 2, h * 0.22, 22, "#9A5B2A", 0.32);
          serif(c, "Benne Pralines", w / 2, h * 0.56, 96, "#1F2D52", true);
          rule(c, w * 0.28, w * 0.72, h * 0.66, "#9A5B2A", 2);
          small(c, "PECAN · BENNE SEED · CANE SUGAR", w / 2, h * 0.77, 17, "#1F2D52", 0.2);
          small(c, "SAVANNAH, GA        NET WT 8 OZ (227 g)", w / 2, h * 0.88, 14, "#1F2D52", 0.14, 600);
        });
        g.add(at(wrapLabel(36.25, 36, 2.6, printed(tex, "praline")), 0, 36, 0));
        return { g, h: 92, lift: [[lidG, 30], [topG, 14]] };
      },

      // Saltmarsh candle: amber glass tumbler, poured soy wax, cotton wick
      candle() {
        const g = new THREE.Group();
        const outer = [[0, 0.5], [30, 0], [35, 1.5], [37, 5], [37.4, 84], [36.6, 86.2], [35.2, 86.2], [34.6, 84], [34.4, 9], [30, 7.6], [0, 7.6]];
        g.add(new THREE.Mesh(lathe(outer, 56), glass("#5A2808", 0.84, { depthWrite: true })));
        const wax = [[0, 7.6], [34.3, 7.6], [34.3, 72], [33.5, 72.4], [20, 71.4], [0, 70.8]];   // the top dips slightly toward the wick
        g.add(new THREE.Mesh(lathe(wax, 56), new THREE.MeshPhysicalMaterial({ color: srgb("#EFE3CB"), roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.6 })));
        const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 11, 8), std({ color: srgb("#E8DFCC"), roughness: 1 }));
        wick.position.set(0, 76, 0); wick.rotation.z = 0.12; g.add(wick);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 6), std({ color: srgb("#1C1714"), roughness: 1 }));
        tip.position.set(-0.6, 81.5, 0); tip.scale.y = 1.6; g.add(tip);
        const tex = label("candle", 700, 340, (c, w, h) => {
          kraft(c, w, h, "#CDB089", { flute: 0 });
          c.fillStyle = "rgba(255,250,240,.12)"; c.fillRect(0, 0, w, h);
          frame(c, w, h, 16, "#2A2016", 2);
          small(c, "BROUGHTON CANDLE CO.", w / 2, h * 0.2, 20, "#2A2016", 0.3);
          serif(c, "Saltmarsh", w / 2, h * 0.52, 104, "#2A2016", true);
          small(c, "SEA SALT · VETIVER · LOW-TIDE GRASS", w / 2, h * 0.68, 17, "#2A2016", 0.18, 600);
          rule(c, w * 0.36, w * 0.64, h * 0.76, "#2A2016", 1.5);
          small(c, "HAND-POURED SOY WAX · 9 OZ · SAVANNAH, GA", w / 2, h * 0.86, 13, "#2A2016", 0.14, 600);
        });
        g.add(at(wrapLabel(37.7, 44, 2.3, printed(tex, "candle", 0.9)), 0, 42, 0));
        return { g, h: 87 };
      },

      // Pepper sauce: a woozy bottle of red sauce, knurled cap, shrink band
      sauce() {
        const g = new THREE.Group();
        const bottle = [[0, 0.6], [19, 0], [23.5, 1.6], [24.8, 6], [24.8, 82], [24, 90], [19.5, 98], [13, 106], [9.6, 113], [9.2, 118], [9.2, 141], [10.3, 142], [10.3, 145], [9, 146]];
        const juice = [[0, 2.8], [21.5, 2.8], [22.6, 6.5], [22.6, 82], [21.8, 89], [17.6, 97], [11.4, 105], [7.8, 112], [7.4, 118], [7.4, 126], [0, 126]];
        g.add(new THREE.Mesh(lathe(juice, 48), new THREE.MeshPhysicalMaterial({ color: srgb("#8A170A"), roughness: 0.18, clearcoat: 0.6, transparent: true, opacity: 0.96, envMapIntensity: 0.9 })));
        g.add(new THREE.Mesh(lathe(bottle, 48), glass("#FFFFFF", 0.13)));
        // knurled cap
        const capG = new THREE.Group(); g.add(capG);
        const knurl = canvasTexture("knurl", 128, 16, (c, w, h) => { for (let x = 0; x < w; x += 4) { c.fillStyle = "#3a3a3a"; c.fillRect(x, 0, 2, h); c.fillStyle = "#151515"; c.fillRect(x + 2, 0, 2, h); } });
        knurl.wrapS = THREE.RepeatWrapping; knurl.repeat.set(6, 1);
        capG.add(at(new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 17, 48), [new THREE.MeshPhysicalMaterial({ map: knurl, bumpMap: knurl, bumpScale: 0.6, roughness: 0.42, clearcoat: 0.3 }), std({ color: srgb("#1A1A1A"), roughness: 0.4 }), std({ color: srgb("#1A1A1A") })]), 0, 154, 0));
        // clear shrink band over cap and neck, with a perforation line
        const band = canvasTexture("band", 256, 64, (c, w, h) => { c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.95)"; for (let x = 0; x < w; x += 8) c.fillRect(x, h * 0.5, 4, 2); });
        capG.add(at(new THREE.Mesh(new THREE.CylinderGeometry(11.5, 10.2, 20, 48, 1, true), new THREE.MeshPhysicalMaterial({ map: band, transparent: true, opacity: 0.5, roughness: 0.15, clearcoat: 1, depthWrite: false })), 0, 147, 0));
        const tex = label("sauce", 620, 420, (c, w, h) => {
          paper(c, w, h, "#F5EEDF");
          c.fillStyle = "#A3200F"; c.fillRect(0, 0, w, h * 0.12); c.fillRect(0, h * 0.88, w, h * 0.12);
          small(c, "OGEECHEE PEPPER CO.", w / 2, h * 0.08, 22, "#F5EEDF", 0.3);
          // a drawn pepper, stem and all
          c.save(); c.translate(w / 2, h * 0.36); c.rotate(-0.35);
          c.fillStyle = "#A3200F"; c.beginPath(); c.moveTo(-70, -8); c.bezierCurveTo(-20, -34, 50, -24, 82, 14); c.bezierCurveTo(40, 4, -20, 20, -70, 14); c.closePath(); c.fill();
          c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(-50, -10); c.bezierCurveTo(-10, -22, 30, -18, 55, -4); c.lineTo(50, -1); c.bezierCurveTo(20, -12, -10, -14, -48, -6); c.fill();
          c.strokeStyle = "#3D5A2A"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(-70, 3); c.quadraticCurveTo(-88, 0, -92, -16); c.stroke();
          c.restore();
          serif(c, "Pepper Sauce", w / 2, h * 0.64, 84, "#1F1A17", true);
          small(c, "DATIL · CAYENNE · CIDER VINEGAR", w / 2, h * 0.74, 17, "#1F1A17", 0.18, 600);
          small(c, "SMALL BATCH · HOT", w / 2, h * 0.81, 16, "#A3200F", 0.3);
          small(c, "5 FL OZ (148 mL) · SAVANNAH, GA", w / 2, h * 0.955, 14, "#F5EEDF", 0.16, 600);
        });
        g.add(at(wrapLabel(25.1, 56, 2.5, printed(tex, "sauce", 0.7)), 0, 46, 0));
        return { g, h: 163, lift: [[capG, 22]] };
      },

      // Stone-ground grits: a stand-up kraft bag, gusseted, heat-sealed top
      grits() {
        const g = new THREE.Group();
        const W2 = 112, H2 = 150, D2 = 46;
        const geo = new THREE.BoxGeometry(W2, H2, D2, 24, 36, 6);
        const p = geo.attributes.position, R = rng(21);
        for (let i = 0; i < p.count; i++) {
          let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          const t = (y + H2 / 2) / H2;                                          // 0 bottom .. 1 top
          const flat = smooth(0.62, 0.97, t);                                   // bag pinches flat toward the seal
          const belly = 1 - Math.pow(Math.abs(x) / (W2 / 2), 4) * 0.35;         // softer at the sides
          z *= lerp(belly, 0.06, flat);
          x *= 1 + Math.sin(t * Math.PI) * 0.03 * (1 - flat);
          // creases: grain-free noise that grows where the bag flattens
          const n = Math.sin(x * 0.21 + y * 0.07) * Math.sin(y * 0.33 - x * 0.05) + Math.sin(x * 0.5 + y * 0.42) * 0.4;
          z += Math.sign(z) * n * (0.6 + flat * 2.2) + (R() - 0.5) * 0.3;
          p.setXYZ(i, x, y, z);
        }
        geo.computeVertexNormals();
        const bagSide = kraftMat(canvasTexture("bag-side", 256, 512, (c, w, h) => kraft(c, w, h, "#C9A16F", { flute: 0 })), { roughness: 0.95 });
        const front = canvasTexture("bag-grits", 448, 600, (c, w, h) => {
          kraft(c, w, h, "#C9A16F", { flute: 0 });
          const sh = c.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, "rgba(60,35,10,.18)"); sh.addColorStop(0.3, "rgba(0,0,0,0)"); c.fillStyle = sh; c.fillRect(0, 0, w, h);
          // white sticker label
          const lx = w * 0.13, ly = h * 0.36, lw = w * 0.74, lh = h * 0.42;
          c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(lx + 3, ly + 4, lw, lh);
          c.fillStyle = "#FAF6EE"; c.fillRect(lx, ly, lw, lh);
          c.save(); c.translate(lx, ly);
          c.strokeStyle = "#1F2D52"; c.lineWidth = 2; c.strokeRect(10, 10, lw - 20, lh - 20);
          small(c, "RED MILL STONEGROUND", lw / 2, lh * 0.17, 17, "#7A4E1E", 0.28);
          // ear of corn
          c.save(); c.translate(lw / 2, lh * 0.36);
          c.fillStyle = "#E2B23B"; c.beginPath(); c.ellipse(0, 0, 40, 12, 0, 0, 7); c.fill();
          c.fillStyle = "rgba(150,100,20,.5)"; for (let k = -34; k < 36; k += 8) for (let j = -1; j <= 1; j++) c.fillRect(k, j * 6 - 1, 5, 2);
          c.fillStyle = "#6F8A45"; c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-10, 22, 30, 14); c.quadraticCurveTo(-10, 12, -40, 0); c.fill();
          c.restore();
          serif(c, "Stone-Ground", lw / 2, lh * 0.66, 54, "#1F2D52", true);
          small(c, "YELLOW CORN GRITS", lw / 2, lh * 0.78, 20, "#1F2D52", 0.22, 800);
          small(c, "NET WT 2 LB (907 g) · SAVANNAH, GA", lw / 2, lh * 0.9, 12, "#1F2D52", 0.14, 600);
          c.restore();
          // heat seal ribs along the top
          c.fillStyle = "rgba(70,40,10,.22)"; for (let x = 0; x < w; x += 6) c.fillRect(x, h * 0.015, 3, h * 0.07);
        });
        const bag = new THREE.Mesh(geo, [bagSide, bagSide, bagSide, bagSide, kraftMat(front, { roughness: 0.93 }), bagSide]);
        bag.position.y = H2 / 2; g.add(bag);
        // the seal strip, slightly wider than the bag, with its tear notch
        const seal = new THREE.Mesh(new THREE.BoxGeometry(W2 + 1.5, 11, 3.4, 1, 1, 1), kraftMat(canvasTexture("seal-strip", 256, 32, (c, w, h) => { kraft(c, w, h, "#BB915F", { flute: 0 }); c.fillStyle = "rgba(60,35,10,.35)"; for (let x = 0; x < w; x += 5) c.fillRect(x, 0, 2, h); })));
        seal.position.y = H2 + 1; g.add(seal);
        return { g, h: 157 };
      },

      // Sweetgrass coaster: one long coil of sweetgrass bound with palmetto
      // strips, with a ring of darker bulrush, as Gullah Geechee makers sew them
      coaster() {
        const g = new THREE.Group();
        const pitch = 6.3, r0 = 2.5, rMax = 54, tube = 3.25;
        const turns = (rMax - r0) / pitch;
        class Spiral extends THREE.Curve {
          constructor(a, b) { super(); this.a = a; this.b = b; }
          getPoint(t, o = new THREE.Vector3()) {
            const th = lerp(this.a, this.b, t) * Math.PI * 2;   // a, b in turns
            const r = r0 + (th / (Math.PI * 2)) * pitch;
            return o.set(Math.cos(th) * r, tube, Math.sin(th) * r);
          }
        }
        const grass = (key, base, dark) => {
          const t = canvasTexture(`grass-${key}`, 512, 64, (c, w, h) => {
            c.fillStyle = base; c.fillRect(0, 0, w, h);
            const R = rng(key.length * 9);
            for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${R() < 0.5 ? "255,240,200" : "70,50,20"},${0.08 + R() * 0.2})`; c.fillRect(0, R() * h, w, 1 + R() * 2); }   // blades along the coil
            // palmetto binding: pale wraps crossing the coil
            for (const x of [60, 300]) { c.fillStyle = "#E6D7AE"; c.save(); c.translate(x, 0); c.transform(1, 0, -0.35, 1, 0, 0); c.fillRect(0, 0, 22, h); c.fillStyle = "rgba(0,0,0,.15)"; c.fillRect(20, 0, 2, h); c.restore(); }
            c.fillStyle = dark; c.globalAlpha = 0.18; c.fillRect(0, 0, w, h * 0.12); c.fillRect(0, h * 0.88, w, h * 0.12);
          });
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          return t;
        };
        const part = (a, b, key, base, dark) => {
          const curve = new Spiral(a, b);
          const len = curve.getLength();
          const tex = grass(key, base, dark); tex.repeat.set(len / 46, 1);
          const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(40, Math.round(len / 2.2)), tube, 10, false),
            std({ map: tex, bumpMap: tex, bumpScale: 0.8, roughness: 0.88, envMapIntensity: 0.5 }));
          g.add(m);
        };
        const split1 = turns * 0.42, split2 = turns * 0.6;
        part(0, split1, "light", "#C2AA6A", "#6E5A2A");
        part(split1, split2, "rush", "#7A5632", "#3E2A14");
        part(split2, turns, "light2", "#C6AE6E", "#6E5A2A");
        // tucked end
        const end = new THREE.Mesh(new THREE.SphereGeometry(tube, 10, 8), std({ color: srgb("#B49C5E"), roughness: 0.9 }));
        end.position.set(Math.cos(turns * Math.PI * 2) * rMax, tube, Math.sin(turns * Math.PI * 2) * rMax); g.add(end);
        g.rotation.x = -0.05;
        return { g, h: 8, flat: true };
      },

      // Walking map: accordion-folded, printed on both sides
      map() {
        const g = new THREE.Group();
        const W = 150, H = 100, panels = 3;
        const mapTex = canvasTexture(`fold-map-${META.num}`, 900, 600, (c, w, h) => {
          paper(c, w, h, "#F4EFE4");
          // river along the top
          c.fillStyle = "#A9C6E6"; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, 52); c.bezierCurveTo(w * 0.7, 74, w * 0.35, 40, 0, 70); c.fill();
          c.fillStyle = "#4D6E99"; c.font = `italic 400 26px ${SERIF}`; c.textAlign = "center"; c.fillText("Savannah River", w * 0.55, 34);
          // blocks: the grid of wards, each with its square
          const bx = 34, by = 96, cw = 96, ch = 84, gap = 12;
          for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) {
            const x = bx + i * cw, y = by + j * ch;
            c.fillStyle = "#E7DCC7"; c.fillRect(x, y, cw - gap, ch - gap);
            c.fillStyle = "#DCCFB6"; for (let k = 0; k < 4; k++) c.fillRect(x + 4 + k * 21, y + 4, 17, 14);
            if ((i + j) % 2 === 0 && j < 4) {
              c.fillStyle = "#A9C08F"; c.fillRect(x + cw / 2 - 20, y + ch / 2 - 18, 34, 30);
              c.fillStyle = "#7E9C68"; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + cw / 2 - 12 + (k % 2) * 18, y + ch / 2 - 10 + Math.floor(k / 2) * 14, 5, 0, 7); c.fill(); }
            }
          }
          // the park
          c.fillStyle = "#A9C08F"; c.fillRect(bx + cw * 3, by + ch * 4, cw * 2 - gap, ch - gap);
          c.fillStyle = "#4D6B3D"; c.font = `italic 400 20px ${SERIF}`; c.fillText("Forsyth Park", bx + cw * 4 - gap / 2, by + ch * 4 + 44);
          // walking route: dashed line with numbered stops
          const stops = [[130, 130], [320, 210], [500, 130], [690, 300], [500, 390], [320, 470]];
          c.strokeStyle = "#C2412D"; c.lineWidth = 5; c.setLineDash([12, 9]); c.beginPath();
          stops.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]);
          stops.forEach(([x, y], k) => { c.fillStyle = "#C2412D"; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "800 17px 'Instrument Sans', sans-serif"; c.textBaseline = "middle"; c.fillText(String(k + 1), x, y + 1); c.textBaseline = "alphabetic"; });
          // title block, compass, scale bar
          c.fillStyle = "#FBF8F1"; c.fillRect(w - 290, h - 128, 262, 104); c.strokeStyle = "#1F2D52"; c.lineWidth = 2; c.strokeRect(w - 290, h - 128, 262, 104);
          serif(c, "The Squares", w - 159, h - 76, 40, "#1F2D52", true);
          small(c, "A WALKING MAP · 2.1 MI", w - 159, h - 46, 14, "#1F2D52", 0.2);
          c.fillStyle = "#1F2D52"; c.beginPath(); c.moveTo(60, h - 80); c.lineTo(70, h - 40); c.lineTo(60, h - 48); c.lineTo(50, h - 40); c.fill();
          c.font = "800 16px 'Instrument Sans'"; c.fillText("N", 60, h - 88);
          c.fillRect(100, h - 44, 120, 4); c.fillStyle = "#F4EFE4"; c.fillRect(160, h - 43, 60, 2);
          // fold shading: each panel catches the light a little differently
          for (let k = 0; k < panels; k++) { const gr = c.createLinearGradient(k * w / panels, 0, (k + 1) * w / panels, 0); gr.addColorStop(0, k % 2 ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.06)"); gr.addColorStop(1, k % 2 ? "rgba(255,255,255,.03)" : "rgba(0,0,0,.08)"); c.fillStyle = gr; c.fillRect(k * w / panels, 0, w / panels, h); }
        });
        const backTex = canvasTexture(`fold-map-back-${META.num}`, 900, 600, (c, w, h) => {
          paper(c, w, h, "#1F2D52");
          c.fillStyle = "rgba(255,255,255,.04)"; c.fillRect(0, 0, w, h);
          serif(c, "Savannah", w * 5 / 6, h * 0.48, 64, "#F4E9D6", true);
          small(c, "WALKING MAP OF THE SQUARES", w * 5 / 6, h * 0.58, 16, "#F7B731", 0.24);
        });
        // a plane folded like an accordion (zig-zag along x)
        const geo = new THREE.PlaneGeometry(W, H, panels * 8, 1);
        geo.rotateX(-Math.PI / 2);
        const pp = geo.attributes.position;
        for (let i = 0; i < pp.count; i++) {
          const u = (pp.getX(i) + W / 2) / (W / panels);
          pp.setY(i, Math.abs((u % 2) - 1) * 7 + 1);   // zig-zag: ridges and valleys at the folds
        }
        geo.computeVertexNormals();
        const paperBump = grain("map", 256, 256, 0.3);
        g.add(new THREE.Mesh(geo, std({ map: mapTex, roughness: 0.78, bumpMap: paperBump, bumpScale: 0.1, side: THREE.FrontSide })));
        g.add(new THREE.Mesh(geo, std({ map: backTex, roughness: 0.78, side: THREE.BackSide })));
        return { g, h: 8, flat: true };
      },

      // Field guide: a paperback with a matte cover, page block and a ribbon
      guide() {
        const g = new THREE.Group();
        const cover = canvasTexture(`guide-${META.num}`, 440, 640, (c, w, h) => {
          paper(c, w, h, "#1D2B55");
          const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "rgba(255,255,255,.07)"); gr.addColorStop(1, "rgba(0,0,0,.14)");
          c.fillStyle = gr; c.fillRect(0, 0, w, h);
          frame(c, w, h, 22, "rgba(247,183,49,.85)", 2);
          small(c, `MARLOWBY FIELD GUIDES · NO. ${META.num}`, w / 2, h * 0.1, 14, "#F7B731", 0.26);
          serif(c, META.city, w / 2, h * 0.27, 84, "#F4E9D6", true);
          small(c, "A FIELD GUIDE TO THE CITY", w / 2, h * 0.34, 16, "#F4E9D6", 0.24, 600);
          // a live oak with moss, drawn in two inks
          c.save(); c.translate(w / 2, h * 0.72);
          c.strokeStyle = "#F4E9D6"; c.lineCap = "round";
          const branch = (x, y, a, len, wdt, d) => {
            if (d === 0 || len < 6) return;
            const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
            c.lineWidth = wdt; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
            if (d < 3) { c.strokeStyle = "rgba(175,200,150,.55)"; c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x2 - 4 + k * 4, y2); c.lineTo(x2 - 5 + k * 4, y2 + 14 + k * 5); c.stroke(); } c.strokeStyle = "#F4E9D6"; }
            branch(x2, y2, a - 0.42, len * 0.74, wdt * 0.66, d - 1);
            branch(x2, y2, a + 0.38, len * 0.7, wdt * 0.66, d - 1);
          };
          c.lineWidth = 14; c.beginPath(); c.moveTo(0, 80); c.lineTo(0, 10); c.stroke();
          branch(0, 10, -Math.PI / 2 - 0.9, 70, 10, 6); branch(0, 10, -Math.PI / 2 + 0.9, 70, 10, 6); branch(0, 10, -Math.PI / 2, 46, 9, 5);
          c.restore();
          small(c, "PLACES · MAKERS · SQUARES · FOOD", w / 2, h * 0.93, 13, "#F4E9D6", 0.2, 600);
        });
        const edge = canvasTexture("page-edge", 256, 32, (c, w, h) => { c.fillStyle = "#F1EBDD"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 1.6) { c.fillStyle = `rgba(120,100,70,${0.08 + Math.random() * 0.1})`; c.fillRect(0, y, w, 0.6); } });
        const pages = std({ map: edge, roughness: 0.95 });
        const coverMat = std({ map: cover, roughness: 0.7, bumpMap: grain("cover", 256, 256, 0.25), bumpScale: 0.12 });
        const navy = std({ color: srgb("#1D2B55"), roughness: 0.7 });
        // page block, slightly smaller than the covers
        const block = new THREE.Mesh(new THREE.BoxGeometry(106, 8.4, 156), [pages, navy, pages, pages, pages, pages]);
        block.position.set(1, 5.2, 0); g.add(block);
        const sheet = (y, mat) => { const m = new THREE.Mesh(new THREE.RoundedBoxGeometry(110, 1.1, 160, 2, 0.5), mat); m.position.y = y; g.add(m); };
        sheet(10, [navy, navy, coverMat, navy, navy, navy]);
        sheet(0.55, navy);
        // rounded spine
        const spine = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 160, 16, 1, true, Math.PI, Math.PI), navy);
        spine.rotation.x = Math.PI / 2; spine.position.set(-55, 5.3, 0); spine.scale.set(0.5, 1, 1); g.add(spine);
        // ribbon marker poking out of the bottom
        const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(5, 26), std({ color: srgb("#F7B731"), roughness: 0.45, side: THREE.DoubleSide }));
        ribbon.rotation.x = -Math.PI / 2 + 0.25; ribbon.position.set(18, 4.5, 88); g.add(ribbon);
        return { g, h: 11, flat: true };
      },

      // Oyster-shell dish: a shallow thrown bowl, glaze pooling in the well,
      // unglazed foot where it stood on the kiln shelf
      dish() {
        const g = new THREE.Group();
        const crazeTex = canvasTexture("dish-craze", 512, 512, (c, w, h) => {
          c.fillStyle = "#BAC4B0"; c.fillRect(0, 0, w, h);
          const R = rng(23);
          // pooled glaze: a little darker toward the centre of the well
          const gr = c.createLinearGradient(0, 0, 0, h);
          gr.addColorStop(0, "rgba(140,156,142,.00)"); gr.addColorStop(1, "rgba(74,96,84,.62)");
          c.fillStyle = gr; c.fillRect(0, 0, w, h);
          c.strokeStyle = "rgba(92,86,72,.46)"; c.lineWidth = 1.3;   // crazing
          for (let i = 0; i < 70; i++) {
            c.beginPath(); let x = R() * w, y = R() * h; c.moveTo(x, y);
            for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 90; y += (R() - 0.5) * 90; c.lineTo(x, y); }
            c.stroke();
          }
          for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(90,84,74,${R() * 0.16})`; c.fillRect(R() * w, R() * h, 2, 2); }
        });
        const glaze = new THREE.MeshPhysicalMaterial({
          map: crazeTex, bumpMap: crazeTex, bumpScale: 0.16, color: srgb("#C7D0C0"),
          roughness: 0.34, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.55, side: THREE.DoubleSide });
        // profile: foot ring, wall flaring out, rolled lip, back down the inside
        const prof = [[16, 0], [18, 1.6], [18, 6], [24, 8], [38, 15], [50, 27], [55, 38], [56, 44],
                      [54, 45], [48, 33], [36, 21], [23, 13], [16, 11], [15, 8]];
        g.add(new THREE.Mesh(lathe(prof, 64), glaze));
        const clayMat = std({ color: srgb("#A98B6B"), roughness: 0.96 });
        const rim = new THREE.Mesh(new THREE.TorusGeometry(55.2, 1.5, 8, 64), clayMat);
        rim.rotation.x = Math.PI / 2; rim.position.y = 43.6; g.add(rim);
        g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(18, 16, 2.2, 48), clayMat), 0, 1.1, 0));  // raw foot
        return { g, h: 45 };
      },

      // Chicory coffee: a block-bottom kraft bag, rolled and tin-tied, with the
      // one-way valve a fresh roast needs
      coffee() {
        const g = new THREE.Group();
        const W2 = 86, H2 = 128, D2 = 44;
        const bagTex = label("coffee", 620, 900, (c, w, h) => {
          kraft(c, w, h, "#A8855C");
          c.fillStyle = "#13233F"; c.fillRect(0, h * 0.30, w, h * 0.33);
          small(c, "BULL STREET ROASTERS", w / 2, h * 0.17, 25, "#2A2016", 0.3);
          rule(c, w * 0.22, w * 0.78, h * 0.22, "#2A2016", 2);
          serif(c, "Chicory", w / 2, h * 0.44, 118, "#F5EEDF", true);
          small(c, "NEW ORLEANS STYLE", w / 2, h * 0.52, 20, "#F7B731", 0.28);
          small(c, "DARK ROAST · GROUND · 12 OZ", w / 2, h * 0.585, 17, "#F5EEDF", 0.18, 600);
          small(c, "ROASTED ON BULL ST, SAVANNAH GA", w / 2, h * 0.72, 15, "#2A2016", 0.16, 600);
          small(c, "CHICORY STRETCHED THE RATION IN THE", w / 2, h * 0.79, 13, "#4A3A28", 0.1, 500);
          small(c, "BLOCKADE YEARS AND STAYED FOR THE TASTE", w / 2, h * 0.825, 13, "#4A3A28", 0.1, 500);
        });
        const side = kraftMat(canvasTexture("coffee-side", 128, 256, (c, w, h) => kraft(c, w, h, "#A8855C")));
        const face = kraftMat(bagTex);
        const body = new THREE.Mesh(new THREE.BoxGeometry(W2, H2, D2), [side, side, side, side, face, side]);
        body.position.y = H2 / 2; g.add(body);
        // rolled top: two folds pressed over
        const rollMat = kraftMat(canvasTexture("coffee-roll", 128, 64, (c, w, h) => kraft(c, w, h, "#9B7A54")));
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, W2 + 1.5, 20, 1, false, 0, Math.PI), rollMat);
        roll.rotation.z = Math.PI / 2; roll.position.set(0, H2 + 4, 0); g.add(roll);
        // tin tie: a flat metal strip across the roll, bent down at both ends
        const tieMat = std({ color: srgb("#9AA0A6"), roughness: 0.35, metalness: 0.75 });
        const tie = new THREE.Mesh(new THREE.BoxGeometry(W2 + 10, 5, 2.4), tieMat);
        tie.position.set(0, H2 + 6.5, 0); g.add(tie);
        [-1, 1].forEach((s) => {
          const end = new THREE.Mesh(new THREE.BoxGeometry(2.4, 11, 2.4), tieMat);
          end.position.set(s * (W2 / 2 + 3), H2 + 2, 0); end.rotation.z = s * 0.6; g.add(end);
        });
        // degassing valve
        const valve = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 1.4, 24),
          std({ color: srgb("#2B2B2B"), roughness: 0.55 }));
        valve.rotation.x = Math.PI / 2; valve.position.set(-W2 * 0.26, H2 * 0.74, D2 / 2 + 0.4); g.add(valve);
        return { g, h: H2 + 14 };
      },

      // Spanish moss soap: a cold-pressed bar, bevelled edges, paper belly band
      soap() {
        const g = new THREE.Group();
        const W2 = 76, H2 = 34, D2 = 50;
        const barTex = canvasTexture("soap-bar", 256, 256, (c, w, h) => {
          c.fillStyle = "#AFBE9E"; c.fillRect(0, 0, w, h);
          const R = rng(31);
          // flecks of dried moss through the bar
          for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${70 + R() * 40},${78 + R() * 36},${54 + R() * 26},${0.3 + R() * 0.5})`; c.beginPath(); c.ellipse(R() * w, R() * h, 1 + R() * 3.4, 0.8 + R() * 1.6, R() * 3, 0, 7); c.fill(); }
          for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(255,255,255,${R() * 0.3})`; c.fillRect(R() * w, R() * h, 1.6, 1.6); }
        });
        const bar = new THREE.Mesh(new THREE.RoundedBoxGeometry(W2, H2, D2, 3, 4),
          new THREE.MeshPhysicalMaterial({ map: barTex, bumpMap: barTex, bumpScale: 0.35, roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.7 }));
        bar.position.y = H2 / 2; g.add(bar);
        const bandTex = label("soap", 760, 300, (c, w, h) => {
          paper(c, w, h, "#F7F3E8");
          c.fillStyle = "#5C6B4A"; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10);
          small(c, "ISLE OF HOPE SOAPERY", w / 2, h * 0.26, 21, "#3C4733", 0.3);
          serif(c, "Spanish Moss", w / 2, h * 0.60, 84, "#3C4733", true);
          small(c, "COLD-PRESSED · CURED SIX WEEKS · 4.5 OZ", w / 2, h * 0.80, 15, "#5C6B4A", 0.16, 600);
        });
        // the band wraps the short way round, open at the ends
        // open at the top and bottom, like a band slid over the bar
        const bandFace = printed(bandTex, "soap", 0.86);
        const bandEdge = std({ color: srgb("#F7F3E8"), roughness: 0.9 });
        const band = new THREE.Mesh(new THREE.BoxGeometry(W2 * 0.52, H2 + 1.6, D2 + 1.6),
          [bandFace, bandFace, bandEdge, bandEdge, bandFace, bandFace]);
        band.position.y = H2 / 2; g.add(band);
        return { g, h: H2 };
      },

      // Peach preserve: a squat mason jar, two-piece lid, cloth topper under
      // the ring the way a small kitchen finishes a jar
      preserve() {
        const g = new THREE.Group();
        const jar = [[0, 0.6], [30, 0], [35, 1.5], [36.5, 6], [36.5, 62], [35, 70], [27, 78], [25, 82], [25, 92]];
        g.add(new THREE.Mesh(lathe(jar, 52), glass("#EFF3EC", 0.26)));
        // the preserve itself, sitting just below the shoulder
        const jam = [[0, 3], [34, 3], [34, 60], [32.6, 68], [26, 74], [0, 74]];
        g.add(new THREE.Mesh(lathe(jam, 52), new THREE.MeshPhysicalMaterial({
          color: srgb("#D2762A"), roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.35,
          transparent: true, opacity: 0.97, envMapIntensity: 0.8 })));
        const lidG = new THREE.Group(); g.add(lidG);
        // gingham topper, pinked at the edge, bulging a little over the mouth
        const clothTex = canvasTexture("preserve-cloth", 256, 256, (c, w, h) => {
          c.fillStyle = "#F6EFE2"; c.fillRect(0, 0, w, h);
          c.fillStyle = "rgba(170,60,42,.45)";
          for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 16, h);
          for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 16);
        });
        const cloth = new THREE.Mesh(lathe([[0, 2.4], [18, 2.2], [27, 1.2], [31, -2], [32.5, -7]], 44),
          std({ map: clothTex, roughness: 0.95, side: THREE.DoubleSide }));
        cloth.position.y = 92; lidG.add(cloth);
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(27.5, 27.5, 11, 48, 1, true),
          std({ color: srgb("#C9CDD2"), roughness: 0.38, metalness: 0.7 }));
        ring.position.y = 88; lidG.add(ring);
        const tex = label("preserve", 560, 360, (c, w, h) => {
          paper(c, w, h, "#FBF4E6");
          frame(c, w, h, 14, "#8A4A1C", 2, true);
          small(c, "WORMSLOE PRESERVES", w / 2, h * 0.19, 20, "#8A4A1C", 0.28);
          serif(c, "Peach", w / 2, h * 0.52, 104, "#6B3A14", true);
          small(c, "SET WITH SORGHUM, NOT PECTIN", w / 2, h * 0.655, 16, "#6B3A14", 0.16, 600);
          rule(c, w * 0.3, w * 0.7, h * 0.72, "#8A4A1C", 1.5);
          small(c, "PUT UP IN SAVANNAH, GA · 9 OZ", w / 2, h * 0.84, 14, "#6B3A14", 0.14, 600);
        });
        g.add(at(wrapLabel(36.8, 42, 2.4, printed(tex, "preserve", 0.84)), 0, 32, 0));
        return { g, h: 99, lift: [[lidG, 24]] };
      },

      // Live oak linocut: a pulled print on cotton rag, signed in pencil, the
      // ink sitting proud of the paper the way a hand-pulled print does
      print() {
        const g = new THREE.Group();
        const W2 = 132, H2 = 100;
        const inkTex = canvasTexture("print-sheet", 900, 680, (c, w, h) => {
          paper(c, w, h, "#F6F1E4");
          c.save();
          c.translate(w / 2, h * 0.56);
          // trunk
          c.fillStyle = "#1B2A24";
          c.beginPath(); c.moveTo(-40, 160); c.bezierCurveTo(-22, 40, -46, -10, -30, -66);
          c.lineTo(34, -68); c.bezierCurveTo(50, -6, 26, 48, 46, 160); c.closePath(); c.fill();
          // limbs reaching sideways, the way a live oak does
          const limb = (sx, sy, ex, ey, cx, cy, wdt) => {
            c.lineWidth = wdt; c.lineCap = "round"; c.strokeStyle = "#1B2A24";
            c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(cx, cy, ex, ey); c.stroke();
          };
          limb(-20, -40, -330, 10, -180, -130, 40);
          limb(20, -46, 330, 4, 180, -136, 40);
          limb(-10, -70, -210, -160, -120, -164, 26);
          limb(14, -74, 220, -164, 130, -168, 26);
          limb(-6, -100, -60, -210, -56, -170, 18);
          limb(10, -104, 70, -208, 62, -172, 18);
          // canopy: overlapping cut marks rather than a solid blob
          const R = rng(41);
          for (let i = 0; i < 330; i++) {
            const a = R() * Math.PI * 2, rr = Math.pow(R(), 0.62);
            const x = Math.cos(a) * rr * 360, y = -186 + Math.sin(a) * rr * 112;
            c.fillStyle = "#1B2A24";
            c.save(); c.translate(x, y); c.rotate(a);
            c.fillRect(-10 - R() * 16, -2.4, 20 + R() * 32, 5); c.restore();
          }
          // spanish moss hanging off the limbs
          for (let i = 0; i < 70; i++) {
            const x = -320 + R() * 640, y = -120 + R() * 60;
            c.strokeStyle = "#1B2A24"; c.lineWidth = 3;
            c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 30, x - 3, y + 54 + R() * 40); c.stroke();
          }
          c.fillRect(-340, 150, 680, 9);
          c.restore();
          // pencil hand: edition, title, signature, below the image
          c.fillStyle = "#6B6457"; c.font = "400 20px 'Instrument Sans', sans-serif";
          c.textAlign = "left";  c.fillText("12/40", w * 0.13, h * 0.935);
          c.textAlign = "center"; c.font = `italic 400 24px ${SERIF}`; c.fillText("Live Oak, Bonaventure", w / 2, h * 0.935);
          c.textAlign = "right"; c.font = `italic 400 22px ${SERIF}`; c.fillText("Starland Print Shop", w * 0.87, h * 0.935);
          c.textAlign = "center";
        });
        const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W2, H2, 24, 18),
          std({ map: inkTex, roughness: 0.88, bumpMap: grain("print", 256, 256, 0.4), bumpScale: 0.12, side: THREE.DoubleSide }));
        sheet.rotation.x = -Math.PI / 2;
        // paper never lies perfectly flat
        const pp = sheet.geometry.attributes.position;
        for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 0.05) * 1.1 + Math.cos(pp.getY(i) * 0.07) * 0.9);
        sheet.geometry.computeVertexNormals();
        sheet.position.y = 2; g.add(sheet);
        return { g, h: 4, flat: true };
      },

      // Pecan brittle: shards in a clear bag, folded kraft header stapled on
      brittle() {
        const g = new THREE.Group();
        const W2 = 84, H2 = 104, D2 = 30;
        const shardTex = canvasTexture("brittle-skin", 256, 256, (c, w, h) => {
          c.fillStyle = "#C98B33"; c.fillRect(0, 0, w, h);
          const R = rng(17);
          for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(${96 + R() * 40},${58 + R() * 22},${20},${0.4 + R() * 0.4})`; c.beginPath(); c.ellipse(R() * w, R() * h, 7 + R() * 13, 4 + R() * 6, R() * 3, 0, 7); c.fill(); }
          for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,236,196,${R() * 0.45})`; c.beginPath(); c.arc(R() * w, R() * h, 1 + R() * 2.4, 0, 7); c.fill(); }   // the aerated bubbles
        });
        const shardMat = new THREE.MeshPhysicalMaterial({ map: shardTex, bumpMap: shardTex, bumpScale: 1.1, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.3 });
        const R = rng(7);
        for (let i = 0; i < 9; i++) {
          const sh = new THREE.Mesh(new THREE.BoxGeometry(14 + R() * 22, 3 + R() * 2.4, 12 + R() * 18), shardMat);
          sh.position.set((R() - 0.5) * W2 * 0.62, 9 + R() * 54, (R() - 0.5) * D2 * 0.5);
          sh.rotation.set(R() * 3, R() * 3, R() * 3);
          g.add(sh);
        }
        // the bag: a clear sleeve, barely there
        const bag = new THREE.Mesh(new THREE.CylinderGeometry(W2 * 0.62, W2 * 0.5, H2, 4, 1, true, Math.PI / 4),
          new THREE.MeshPhysicalMaterial({ color: srgb("#F2F4F0"), roughness: 0.3, transparent: true, opacity: 0.3, clearcoat: 1, clearcoatRoughness: 0.25, side: THREE.DoubleSide, depthWrite: false }));
        bag.position.y = H2 / 2; bag.scale.z = D2 / W2 * 1.1; g.add(bag);
        const headTex = label("brittle", 560, 300, (c, w, h) => {
          kraft(c, w, h, "#C7A878");
          frame(c, w, h, 12, "#2A2016", 2);
          small(c, "TYBEE SUGARWORKS", w / 2, h * 0.26, 21, "#2A2016", 0.3);
          serif(c, "Pecan Brittle", w / 2, h * 0.62, 78, "#2A2016", true);
          small(c, "SNAPPED BY HAND · 6 OZ", w / 2, h * 0.82, 15, "#2A2016", 0.18, 600);
        });
        const head = new THREE.Mesh(new THREE.BoxGeometry(W2 + 2, 32, 3.2), printed(headTex, "brittle", 0.9));
        head.position.y = H2 + 11; g.add(head);
        // the bag's crimped top, gathered under the card
        const crimp = new THREE.Mesh(new THREE.BoxGeometry(W2 + 1, 9, 5),
          new THREE.MeshPhysicalMaterial({ color: srgb("#EDEFEA"), roughness: 0.4, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
        crimp.position.y = H2 - 1.5; g.add(crimp);
        [-1, 1].forEach((s) => {
          const st = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 3.4), std({ color: srgb("#A8ADB4"), roughness: 0.3, metalness: 0.8 }));
          st.position.set(s * 16, H2 - 1, 2.2); g.add(st);
        });
        return { g, h: H2 + 26 };
      },

      // Marsh salt: a small cork-stoppered jar of flake salt
      salt() {
        const g = new THREE.Group();
        const jar = [[0, 0.5], [19, 0], [22, 1.2], [22.6, 5], [22.6, 44], [21, 50], [15, 55], [14, 58], [14, 64]];
        g.add(new THREE.Mesh(lathe(jar, 44), glass("#F0F4F1", 0.22)));
        // flakes: thin pyramids, piled, not a powder
        const flakeMat = new THREE.MeshPhysicalMaterial({ color: srgb("#E8EDEF"), roughness: 0.46, clearcoat: 0.35 });
        const R = rng(13);
        for (let i = 0; i < 64; i++) {
          const fl = new THREE.Mesh(new THREE.ConeGeometry(3.2 + R() * 3.4, 2 + R() * 2.2, 4), flakeMat);
          const a = R() * Math.PI * 2, rr = Math.pow(R(), 0.5) * 17;
          fl.position.set(Math.cos(a) * rr, 3 + R() * 38, Math.sin(a) * rr);
          fl.rotation.set(R() * 3, R() * 3, R() * 3);
          g.add(fl);
        }
        const corkG = new THREE.Group(); g.add(corkG);
        const corkTex = canvasTexture("cork", 256, 256, (c, w, h) => {
          c.fillStyle = "#C9A374"; c.fillRect(0, 0, w, h);
          const Q = rng(29);
          for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${120 + Q() * 60},${88 + Q() * 44},${48 + Q() * 30},${0.25 + Q() * 0.45})`; c.beginPath(); c.ellipse(Q() * w, Q() * h, 2 + Q() * 6, 1.5 + Q() * 4, Q() * 3, 0, 7); c.fill(); }
        });
        const cork = new THREE.Mesh(lathe([[0, 0], [13.6, 0], [13.6, 9], [15.5, 10], [15.5, 15], [0, 15]], 32),
          std({ map: corkTex, bumpMap: corkTex, bumpScale: 0.3, roughness: 0.94 }));
        cork.position.y = 58; corkG.add(cork);
        const tex = label("salt", 480, 300, (c, w, h) => {
          paper(c, w, h, "#F4F6F2");
          c.fillStyle = "#3E6277"; c.fillRect(0, 0, w, h * 0.1);
          small(c, "OGEECHEE PEPPER CO.", w / 2, h * 0.075, 17, "#F4F6F2", 0.26);
          serif(c, "Marsh Salt", w / 2, h * 0.52, 76, "#2A3E49", true);
          small(c, "FLAKE · FINISHING · 3 OZ", w / 2, h * 0.70, 15, "#3E6277", 0.2, 600);
          rule(c, w * 0.32, w * 0.68, h * 0.80, "#3E6277", 1.4);
          small(c, "RAKED ON THE OGEECHEE", w / 2, h * 0.90, 13, "#2A3E49", 0.14, 600);
        });
        g.add(at(wrapLabel(22.8, 23, 2.4, printed(tex, "salt", 0.8)), 0, 17, 0));
        return { g, h: 73, lift: [[corkG, 18]] };
      },
    };
    // The home-page belt shows these same objects. Rather than model them a
    // second time, the live-shots build photographs them here, where they are
    // already defined, and tools/render/render-shots.mjs saves the results.
    if (document.querySelector("img[data-good]")) shootGoods(MAKERS);

    // where each thing sits in the fill (x, y, z, yaw, tilt)
    const NEST = {
      praline: [-108, 52, -58, 0.4, 0.05], candle: [-12, 50, -64, -0.3, -0.06], sauce: [104, 20, -60, 0.2, 0.1],
      grits: [100, 32, 55, -0.25, -0.1], coaster: [-100, 118, 56, 0, 0.16], map: [-10, 124, 36, 0.15, 0.1], guide: [10, 132, 4, -0.42, 0.06],
    };
    const goods = (ITEMS.length ? ITEMS : Object.keys(NEST).map((key) => ({ key }))).filter((it) => MAKERS[it.key] && NEST[it.key]).map((it, i) => {
      const made = MAKERS[it.key]();
      made.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      const holder = new THREE.Group();
      holder.add(made.g);
      made.g.position.y = -made.h / 2;                // spin about the middle
      holder.updateMatrixWorld(true);
      const modelBounds = new THREE.Box3().setFromObject(holder);
      const modelSize = modelBounds.getSize(new THREE.Vector3());
      const modelCenter = modelBounds.getCenter(new THREE.Vector3());
      const [x, y, z, yaw, tilt] = NEST[it.key];
      holder.userData = { it, i, h: made.h, vw: Math.hypot(modelSize.x, modelSize.z), vh: Math.hypot(modelSize.y, modelSize.z), center: modelCenter, flat: !!made.flat, lift: (made.lift || []).map(([ob, dy]) => ({ ob, dy, y0: ob.position.y })), nest: new THREE.Vector3(x, y + made.h / 2, z), yaw, tilt, hot: 0, foc: 0, dim: 0 };
      holder.position.copy(holder.userData.nest);
      carton.add(holder);
      return holder;
    });

    /* ---- the month's skyline, rising out of the open box at the end ---- */
    const RIM = H - 2;
    const rimClip = new THREE.Plane(new THREE.Vector3(0, 1, 0), -RIM);
    const cityMat = (hex, rough = 0.82) => std({ color: srgb(hex), roughness: rough, envMapIntensity: 0.9, clippingPlanes: [rimClip] });
    const matCache = new Map();
    const cmat = (hex, rough = 0.82) => { const k = hex + rough; if (!matCache.has(k)) matCache.set(k, cityMat(hex, rough)); return matCache.get(k); };
    const city = new THREE.Group();
    const geoCache = new Map();
    const geo = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
    const K = {
      THREE, DEG, mat: cmat,
      // printed card stock, like a pop-up book: matte, warm, a little uneven
      M: {
        STONE: cmat("#F1E9DA", 0.95), WHITE: cmat("#FBF8F1", 0.92), BRICK: cmat("#D8BE98", 0.95), DEEP: cmat("#3F6FD1", 0.9),
        GLASS: cmat("#8FB3EA", 0.85), NAVY: cmat("#1F3272", 0.9), GOLD: cmat("#F2B035", 0.8), INK: cmat("#14234F", 0.92),
        LEAF: cmat("#8FAE7C", 0.95), TRUNK: cmat("#8A6A4A", 0.95), SKY: cmat("#AFCBF3", 0.92), SNOW: cmat("#FFFFFF", 0.9),
        ADOBE: cmat("#E2BF97", 0.97), CLAY: cmat("#CF946B", 0.97), BARN: cmat("#B9573F", 0.92), ROCK: cmat("#CFC4B2", 0.97),
      },
      add(mesh, x, y, z = 0) { mesh.position.set(x, y, z); mesh.castShadow = true; city.add(mesh); return mesh; },
      box(w, h, d, m) { return new THREE.Mesh(geo(`b${w}|${h}|${d}`, () => Math.min(w, h, d) < 8 ? new THREE.BoxGeometry(w, h, d) : new THREE.RoundedBoxGeometry(w, h, d, 2, 1.6)), m); },
      cyl(rt, rb, h, m, seg = 24) { return new THREE.Mesh(geo(`c${rt}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), m); },
      cone(r, h, m, seg = 4) { return new THREE.Mesh(geo(`k${r}|${h}|${seg}`, () => new THREE.ConeGeometry(r, h, seg)), m); },
      sphere(r, m, seg = 20) { return new THREE.Mesh(geo(`s${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7))), m); },
      dome(r, m) { return new THREE.Mesh(geo(`d${r}`, () => new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)), m); },
      prism(pts, depth, m) {
        return new THREE.Mesh(geo(`p${pts.join()}|${depth}`, () => {
          const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
          const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
          g.translate(0, 0, -depth / 2); return g;
        }), m);
      },
      windows(x, w, h, z, { from = 14, step = 22, m = null } = {}) {
        for (let y = from; y < h - 8; y += step) K.add(K.box(Math.max(4, w * 0.5), 6, 1.6, m || K.M.INK), x, y, z);
      },
    };
    K.tree = (x, s = 1, z = 6) => { K.add(K.box(8 * s, 40 * s, 8 * s, K.M.TRUNK), x, 20 * s, z); K.add(K.sphere(Math.round(22 * s), K.M.LEAF), x, 52 * s, z).scale.y = 0.85; };
    K.pine = (x, s = 1, z = 0) => { K.add(K.box(6 * s, 18 * s, 6 * s, K.M.TRUNK), x, 9 * s, z); K.add(K.cone(Math.round(17 * s), Math.round(58 * s), K.M.LEAF, 7), x, 46 * s, z); };
    K.mountain = (x, w, h, z, m, seg = 5, snow = 0) => {
      const mt = K.add(K.cone(Math.round(w / 2), h, m, seg), x, h / 2, z); mt.rotation.y = 0.3;
      if (snow) K.add(K.cone(Math.round((w / 2) * snow), Math.round(h * snow), K.M.SNOW, seg), x, h - (h * snow) / 2 + 0.5, z).rotation.y = 0.3;
      return mt;
    };
    K.gable = (x, w, h, d, wall, roof, z = 0, pitch = 0.55) => {
      K.add(K.box(w, h, d, wall), x, h / 2, z);
      const rr = (w / 2) * pitch * 2;
      K.add(K.prism([[-w / 2 - 2, 0], [w / 2 + 2, 0], [0, rr]], d + 4, roof), x, h, z);
    };
    SKYLINE(K);
    const sparks = [];
    [[-96, 252, -24], [-6, 268, 0], [84, 252, 24]].forEach(([x, y, rot]) => {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 20, 10), std({ color: srgb(C.amber), roughness: 0.4, clippingPlanes: [rimClip] }));
      sp.position.set(x, y, 10); sp.rotation.z = rot * DEG; sp.userData.baseY = y;
      city.add(sp); sparks.push(sp);
    });
    const CITY_SCALE = 1.2;
    const CITY_UP = RIM - 10, CITY_DOWN = RIM - 420;
    city.scale.setScalar(CITY_SCALE);
    city.position.y = CITY_DOWN;
    city.visible = false;   // the pop-up skyline remains built for product shots

    // The city postcard is the first thing out of the open box, before any products.
    // the card: a postcard-weight photo print. The photo comes from img/cities/
    // when the build found one (data-photo); until then a painted stand-in.
    const CW = 176, CH = 118;
    const cardCanvas = document.createElement("canvas"); cardCanvas.width = 1056; cardCanvas.height = 708;
    const cardTex = new THREE.CanvasTexture(cardCanvas); cardTex.encoding = THREE.sRGBEncoding; cardTex.anisotropy = 8;
    const drawCard = (img) => {
      const c = cardCanvas.getContext("2d"), w = cardCanvas.width, h = cardCanvas.height, B = 28, BB = 92;
      paper(c, w, h, "#FBF8F2");
      const pw = w - B * 2, ph = h - B - BB;
      c.save(); c.beginPath(); c.rect(B, B, pw, ph); c.clip();
      if (img) {
        const k = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
        c.drawImage(img, B + (pw - img.naturalWidth * k) / 2, B + (ph - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
      } else {
        // stand-in: dusk over a square, live oaks hung with moss
        const sky = c.createLinearGradient(0, B, 0, B + ph); sky.addColorStop(0, "#5B78B4"); sky.addColorStop(0.55, "#E9A77A"); sky.addColorStop(1, "#F6D8A8");
        c.fillStyle = sky; c.fillRect(B, B, pw, ph);
        const R = rng(42);
        for (let k = 0; k < 7; k++) {
          const x = B + (k / 6) * pw + (R() - 0.5) * 60, top = B + ph * (0.2 + R() * 0.15);
          c.fillStyle = "#2B3326";
          c.beginPath(); c.ellipse(x, top + 40, 150 + R() * 60, 70 + R() * 20, 0, 0, 7); c.fill();
          c.fillRect(x - 8, top + 60, 16, ph);
          c.strokeStyle = "rgba(120,135,105,.55)"; c.lineWidth = 3;
          for (let m = 0; m < 26; m++) { const mx = x - 150 + R() * 300, my = top + 60 + R() * 40; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + (R() - 0.5) * 6, my + 30 + R() * 70); c.stroke(); }
        }
        c.fillStyle = "#3A3A30"; c.fillRect(B, B + ph * 0.86, pw, ph * 0.14);
      }
      c.restore();
      // print edge shadow and the caption strip
      c.strokeStyle = "rgba(0,0,0,.08)"; c.lineWidth = 2; c.strokeRect(B, B, pw, ph);
      c.fillStyle = "#1F2D52"; c.textAlign = "left"; c.textBaseline = "alphabetic";
      c.font = `italic 400 54px ${SERIF}`; c.fillText(`${META.city}, ${META.stateName || ""}`.replace(/, $/, ""), B, h - 30);
      c.textAlign = "right"; spaced(c, `BOX NO. ${META.num}`, w - B, h - 38, 20, 800, 0.24);
      cardTex.needsUpdate = true;
    };
    drawCard(null);
    if (ds.photo) { const im = new Image(); im.onload = () => drawCard(im); im.src = ds.photo; }
    const cardBack = canvasTexture(`card-back-${META.num}`, 528, 354, (c, w, h) => {
      paper(c, w, h, "#FBF8F2");
      c.strokeStyle = "rgba(31,45,82,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2, 30); c.lineTo(w / 2, h - 30); c.stroke();
      for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(w / 2 + 24, 150 + k * 40); c.lineTo(w - 30, 150 + k * 40); c.stroke(); }
      c.strokeStyle = "#1F2D52"; c.strokeRect(w - 100, 28, 70, 84);
      c.fillStyle = "#1F2D52"; c.textAlign = "left"; spaced(c, `MARLOWBY · BOX NO. ${META.num}`, 30, 50, 14, 800, 0.2);
      c.font = `italic 400 30px ${SERIF}`; c.fillText(`Hello from ${META.city}.`, 30, 110);
      if (ds.credit) { c.font = "600 11px 'Instrument Sans', sans-serif"; c.fillText(ds.credit, 30, h - 28); }
    });
    const edgeMat = std({ color: srgb("#F3EFE6"), roughness: 0.9 });
    const card = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, 1.4), [edgeMat, edgeMat, edgeMat, edgeMat,
      new THREE.MeshPhysicalMaterial({ map: cardTex, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }), std({ map: cardBack, roughness: 0.85 })]);
    card.castShadow = true;
    // glare for the 3D tilt: a soft light that follows the pointer across the print
    const glare = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uPos: { value: new THREE.Vector2(0.5, 0.5) }, uAmt: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec2 uPos; uniform float uAmt; varying vec2 vUv; void main(){ vec2 d = (vUv - uPos) * vec2(1.5, 1.0); float a = smoothstep(0.75, 0.0, length(d)) * uAmt; gl_FragColor = vec4(vec3(1.0), a); }",
    }));
    glare.position.z = 0.8; card.add(glare);
    card.visible = false;
    carton.add(card);
    const cardAim = new THREE.Object3D(); carton.add(cardAim);
    const qUp = new THREE.Quaternion(), qTilt = new THREE.Quaternion(), eTilt = new THREE.Euler();
    const tilt = { x: 0, y: 0, tx: 0, ty: 0, hot: 0, gx: 0.5, gy: 0.5 };

    /* ---- home page: the balloons that bring the box down, and the dust it kicks up ---- */
    const SKY_Y = 3300, BK = 2.3;   // well above the roofline, so it comes out of open sky                       // start height (mm); balloon scale for this box
    let balloons = null;
    const dust = [];
    if (DROP) {
      balloons = makeBalloons();
      balloons.scale.setScalar(BK);
      balloons.traverse((m) => { if (m.isMesh) m.castShadow = true; });
      scene.add(balloons);
      const puff = canvasTexture("dust-puff", 128, 128, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, "rgba(214,196,170,.55)"); gr.addColorStop(1, "rgba(214,196,170,0)");
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      });
      for (let i = 0; i < 16; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 }));
        const a = (i / 16) * Math.PI * 2;
        sp.userData = { dx: Math.cos(a), dz: Math.sin(a), sp: 0.7 + ((i * 37) % 10) / 20 };
        scene.add(sp); dust.push(sp);
      }
    }

    /* ---- HUD: step cards, rail, labels ---- */
    const cards = [...sec.querySelectorAll(".os-card")];
    const labelsEl = sec.querySelector(".open-labels");
    const labels = goods.map((h) => {
      const it = h.userData.it;
      if (!it.name || !labelsEl) return null;
      const el = document.createElement("button");
      el.type = "button";
      el.className = "ol-label";
      el.tabIndex = -1;                       // only reachable once it is actually up
      el.setAttribute("aria-haspopup", "dialog");
      el.setAttribute("aria-label", `Read about ${it.name}${it.maker ? ` by ${it.maker}` : ""}`);
      el.style.setProperty("--d", `${h.userData.i * 40}ms`);
      const name = document.createElement("b");
      name.textContent = it.name;
      el.append(name);
      labelsEl.appendChild(el);
      return el;
    });
    // leader lines from a dot on each item down to its label
    const SVGNS = "http://www.w3.org/2000/svg", anchorV = new THREE.Vector3();
    const leaders = labelsEl ? document.createElementNS(SVGNS, "svg") : null;
    const leadEls = labels.map((el, i) => {
      if (!el || !leaders) return null;
      const gEl = document.createElementNS(SVGNS, "g");
      gEl.style.setProperty("--d", `${i * 40}ms`);
      gEl.innerHTML = '<line pathLength="1"></line><circle r="3.5"></circle>';
      leaders.appendChild(gEl);
      return gEl;
    });
    if (leaders) { leaders.setAttribute("class", "open-leaders"); leaders.setAttribute("aria-hidden", "true"); labelsEl.prepend(leaders); }
    /* ---- the card: what a thing is, and whose it is -------------------
       Opened by clicking the object in the box, or the label under it. The
       label is a real button so this is reachable without a pointer; it only
       enters the tab order once its item is actually out of the box. */
    const cardEl = sec.querySelector("[data-open-card]");
    const exitEl = sec.querySelector("[data-open-card-close]");
    const cardBits = cardEl && {
      cat: cardEl.querySelector("[data-card-cat]"),
      name: cardEl.querySelector("[data-card-name]"),
      story: cardEl.querySelector("[data-card-story]"),
      note: cardEl.querySelector("[data-card-note]"),
      src: cardEl.querySelector("[data-card-src]"),
    };
    let cardFor = null;                       // the holder whose card is open
    let focusY = 0;                           // where the page was when it opened
    function openCard(h) {
      if (!cardEl || !h || !h.userData.it || !h.userData.it.name) return;
      const it = h.userData.it;
      cardFor = h;
      cardBits.cat.textContent = it.cat || "";
      cardBits.name.textContent = it.name;
      cardBits.story.textContent = it.story || "";
      cardBits.note.textContent = it.note || "";
      cardBits.note.hidden = !it.note;
      // "Tybee Sugarworks — confectioner, Tybee Island"
      const where = [it.trade && it.trade.toLowerCase(), it.hood].filter(Boolean).join(", ");
      cardBits.src.textContent = where ? `${it.maker} \u2014 ${where}` : it.maker;
      cardEl.hidden = false;
      exitEl.hidden = false;
      if (labelsEl) labelsEl.classList.add("is-reading");
      // let it paint before the transition, so it animates in rather than appearing
      requestAnimationFrame(() => {
        cardEl.classList.add("is-on"); exitEl.classList.add("is-on");
        focusY = window.scrollY;
      });
      exitEl.focus({ preventScroll: true });
    }
    function closeCard() {
      if (!cardEl || cardEl.hidden) return;
      const back = cardFor != null ? labels[goods.indexOf(cardFor)] : null;
      const wasOnExit = document.activeElement === exitEl;
      cardEl.classList.remove("is-on");
      exitEl.classList.remove("is-on");
      cardEl.hidden = true;
      exitEl.hidden = true;
      if (labelsEl) labelsEl.classList.remove("is-reading");
      cardFor = null;
      if (back && back.tabIndex === 0 && wasOnExit) back.focus({ preventScroll: true });
    }
    if (cardEl) {
      exitEl.addEventListener("click", closeCard);
      // Scrolling is the other way out: the scene is scroll-driven, so moving
      // the page means you have gone back to watching it rather than reading
      // about one thing. A few pixels of slack so the click that opened the
      // card cannot close it.
      addEventListener("scroll", () => {
        if (cardFor && Math.abs(window.scrollY - focusY) > 30) closeCard();
      }, { passive: true });
      labels.forEach((el, i) => el && el.addEventListener("click", () => openCard(goods[i])));
      addEventListener("keydown", (e) => { if (e.key === "Escape") closeCard(); });
      // clicking the object itself, which is the obvious thing to try
      sticky.addEventListener("click", (e) => {
        if (e.target.closest(".ol-card") || e.target.closest(".ol-label")) return;
        if (hot) openCard(hot); else closeCard();
      });
    }

    let stepOn = 0;
    if (DROP) { cards.forEach((c) => c.classList.remove("is-on")); stepOn = -1; }
    const setStep = (i) => {
      if (i === stepOn) return;
      cards.forEach((c, k) => { c.classList.toggle("is-on", k === i); c.classList.toggle("is-past", k < i); });
      stepOn = i;
    };

    /* ---- pointer: the camera follows your head a little; items answer hover ---- */
    const pointer = { x: 0, y: 0, sx: 0, sy: 0, nx: 0, ny: 0, inside: false };
    const ray = new THREE.Raycaster();
    let hot = null;
    const focusDir = new THREE.Vector3(), focusPt = new THREE.Vector3(), focusRight = new THREE.Vector3();
    const FOCUS_DIST = 920;                   // far enough that the tallest thing still fits
    sticky.addEventListener("pointermove", (e) => {
      const b = sticky.getBoundingClientRect();
      pointer.nx = ((e.clientX - b.left) / b.width) * 2 - 1;
      pointer.ny = -(((e.clientY - b.top) / b.height) * 2 - 1);
      pointer.inside = true;
    });
    sticky.addEventListener("pointerleave", () => { pointer.inside = false; pointer.nx = pointer.ny = 0; });

    /* ---- camera path ---- */
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const PATH = [
      [0.00, V(0, 640, 940), V(0, 100, 0)],
      [0.10, V(-60, 620, 1320), V(0, 180, 0)],
      [0.27, V(40, 650, 1420), V(0, 170, 0)],
      [0.46, V(0, 880, 1360), V(0, 100, 0)],
      [0.54, V(0, 850, 1460), V(0, 120, 0)],
      [0.64, V(0, 700, 1700), V(0, 450, 0)],
      [0.80, V(0, 700, 1700), V(0, 450, 0)],
      [0.87, V(0, 700, 1700), V(0, 450, 0)],
      // Keep the spread steady until the final item lands, then pull back and
      // center the whole set for a clean, readable final frame.
      [0.94, V(0, 700, 1700), V(0, 450, 0)],
      [0.988, V(0, 0, 0), V(0, 0, 0)],
      [1.00, V(0, 0, 0), V(0, 0, 0)],
    ];
    const camPos = V(0, 0, 0), camLook = V(0, 0, 0), tmp = V(0, 0, 0);
    function pathAt(o) {
      let i = 0;
      while (i < PATH.length - 2 && o > PATH[i + 1][0]) i++;
      const [a, pa, la] = PATH[i], [b, pb, lb] = PATH[i + 1];
      const t = smooth(a, b, o);
      camPos.copy(pa).lerp(pb, t); camLook.copy(la).lerp(lb, t);
    }

    // where each thing comes to rest after it is tossed out: a loose spread at
    // different heights and depths, every one turned its own way
    let aspect = 1;
    let layoutSpots = [], layoutHeight = 0, layoutBottom = 300;
    const finalLook = V(0, 0, 0);
    function rebuildLayout() {
      const cols = aspect >= 1.25 ? Math.min(3, goods.length) : Math.min(2, goods.length);
      const rows = Math.ceil(goods.length / cols);
      const colWidths = Array(cols).fill(0), rowHeights = Array(rows).fill(0);
      goods.forEach((h, i) => {
        const row = Math.floor(i / cols), col = i % cols;
        colWidths[col] = Math.max(colWidths[col], h.userData.vw);
        rowHeights[row] = Math.max(rowHeights[row], h.userData.vh);
      });
      const gapX = aspect >= 1.25 ? 300 : 280, gapY = 420;
      const layoutWidth = colWidths.reduce((sum, width) => sum + width, 0) + gapX * Math.max(0, cols - 1);
      layoutHeight = rowHeights.reduce((sum, height) => sum + height, 0) + gapY * Math.max(0, rows - 1);
      const colCenters = [], rowCenters = [];
      let x = -layoutWidth / 2;
      colWidths.forEach((width, i) => { colCenters[i] = x + width / 2; x += width + gapX; });
      let y = layoutBottom + layoutHeight;
      rowHeights.forEach((height, i) => { rowCenters[i] = y - height / 2; y -= height + gapY; });
      layoutSpots = goods.map((h, i) => {
        const row = Math.floor(i / cols), col = i % cols, u = h.userData;
        return V(colCenters[col] - u.center.x, rowCenters[row] - u.center.y, -u.center.z);
      });
      finalLook.set(0, layoutBottom + layoutHeight / 2 - 80, 0);
      const tan = Math.tan(cam.fov * Math.PI / 360);
      const fitHeight = (layoutHeight + 280) / (2 * tan * 0.68);
      const fitWidth = layoutWidth / (2 * tan * aspect * 0.68);
      const distance = Math.max(1750, fitHeight, fitWidth) + 280;
      PATH[9][1].set(0, finalLook.y + 100, distance);
      PATH[9][2].copy(finalLook);
      PATH[10][1].copy(PATH[9][1]);
      PATH[10][2].copy(finalLook);
    }
    function flingFor(i) {
      const R = rng(97 + i * 13);
      // The postcard clears the box first. Then each product gets its own
      // launch beat, so objects do not bunch together over the opening.
      return { t0: 0.84 + i * 0.02, dur: 0.033, arc: 75 + R() * 30,
        sx: (R() - 0.5) * 1.2, sy: (R() - 0.5) * 1.6, sz: (R() - 0.5) * 0.7,
        rx: (R() - 0.5) * 0.16, ry: (R() - 0.5) * 0.36, rz: (R() - 0.5) * 0.14, jx: R() - 0.5, jy: R() - 0.5, ph: R() * 6 };
    }
    function spot(i, n, vh, f) {
      return layoutSpots[i] ? layoutSpots[i].clone() : V(0, layoutBottom + vh / 2, 0);
    }
    const easeOutBack = (x) => { const c1 = 1.25, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    const elastic = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * Math.PI * 2.6);

    let prog = null, lastNow = 0;
    const stickerStart = new THREE.Vector3(), stickerPullPoint = new THREE.Vector3();
    const stickerWaypoint = new THREE.Vector3(), stickerDirection = new THREE.Vector3();
    const stickerCenter = new THREE.Vector3(), stickerExitPoint = new THREE.Vector3();
    const stickerCenterRay = new THREE.Vector3(0,0,.5), stickerRight = new THREE.Vector3();
    const stickerSideQ = new THREE.Quaternion(), stickerFrontQ = new THREE.Quaternion(), stickerBackQ = new THREE.Quaternion();
    const stickerSideLocalQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI/2,0));
    const stickerFlipLocalQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);
    const stickerRollQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),-Math.PI/2);
    const stickerAim = new THREE.Object3D();
    function render(now, snap) {
      // progress tracks the window where the sticky frame is pinned
      const st = stage.getBoundingClientRect();
      const travel = Math.max(1, st.height - sticky.clientHeight);
      const raw = clamp(-st.top / travel);
      const target = reduce ? DROP + 0.7 * (1 - DROP) : raw;
      if (prog === null || snap || reduce) prog = target;
      else {
        // time-based follow (~120 ms to catch up), so a slow frame rate never
        // leaves the scene seconds behind the scrollbar
        const dt = Math.min(0.25, Math.max(0, (now - lastNow) / 1000));
        prog += (target - prog) * (1 - Math.exp(-dt * 9));
        if (Math.abs(target - prog) < 0.0004) prog = target;
      }
      lastNow = now;
      const G = prog, t = now / 1000;
      const o = DROP ? clamp((G - DROP) / (1 - DROP)) : G;   // progress of the unboxing itself
      const stickerShake = reduce ? 0 : smooth(0.07,0.09,o) * (1-smooth(0.14,0.17,o));
      const stickerPull = smooth(0.12,0.20,o);
      const stickerEscape = smooth(0.20,0.28,o);
      const stickerTravel = smooth(0.28,0.38,o);
      const stickerFlip = smooth(0.36,0.52,o);
      const stickerExit = smooth(0.68,0.83,o);
      const stickerFade = 1-smooth(0.80,0.86,o);
      const stickerGlimmerStart = smooth(0.48,0.53,o);

      // 0. home page: the box comes down out of the sky under its hot air balloon
      let dropCam = 1;
      if (DROP) {
        const fall = smooth(0.02, DROP * 0.74, G);
        const land = smooth(DROP * 0.72, DROP * 0.84, G);
        const release = smooth(DROP * 0.76, DROP * 1.02, G);
        const ef = easeInOut(fall), loose = 1 - ef;
        const bob = reduce ? 0 : Math.sin(t * 1.6) * 10 * loose;
        carton.position.set(Math.sin(fall * Math.PI) * -60, MAT + SKY_Y * (1 - ef) + bob, 0);
        carton.rotation.z = (reduce ? 0 : Math.sin(t * 1.1) * 0.035) * loose + Math.sin(fall * Math.PI * 2.5) * 0.07 * loose;
        carton.rotation.y = lerp(-0.55, 0, easeOut(fall)) + Math.sin(fall * Math.PI * 2) * 0.22 * loose;
        const squash = Math.sin(land * Math.PI) * 0.04;
        carton.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
        balloons.visible = release < 0.999;
        balloons.position.set(carton.position.x + release * 260, carton.position.y + H + 2 * T + 8 - 58 * BK + release * release * 2600, carton.position.z - release * 300);
        balloons.rotation.set(0, carton.rotation.y * (1 - release), carton.rotation.z * 0.6 + release * 0.25);
        balloons.userData.mats.forEach((m) => { m.opacity = 1 - release * release; });
        balloons.userData.tick(t, reduce, 1 - 0.85 * fall, 1 - release * release);
        if (!reduce) balloons.userData.sway.forEach((b) => {
          b.obj.position.y = b.base.y + Math.sin(t * 1.1 + b.ph) * 3.5;
          b.obj.rotation.z = Math.sin(t * 0.8 + b.ph) * 0.07;
        });
        const puffT = smooth(DROP * 0.72, DROP * 1.05, G);
        dust.forEach((d) => {
          const u = d.userData, rr = 150 + puffT * 260 * u.sp;
          d.position.set(u.dx * rr * 1.2, MAT + 10 + puffT * 60 * u.sp, u.dz * rr);
          const sz = 90 + puffT * 260 * u.sp; d.scale.set(sz, sz, 1);
          d.material.opacity = puffT > 0 && puffT < 1 ? Math.sin(puffT * Math.PI) * 0.6 : 0;
          d.visible = d.material.opacity > 0.01;
        });
        dropCam = smooth(0.02, DROP * 0.92, G);
        sticky.style.setProperty("--intro", (1 - smooth(0.005, 0.05, G)).toFixed(3));
        sticky.classList.toggle("intro-gone", G > 0.045);
      }

      // Turn the carton just enough to show its side label while the cover peels.
      // It eases back toward the front as the product reveal begins.
      const stickerView = smooth(0.015, 0.08, o) * (1 - smooth(0.68, 0.78, o));
      if (o > 0.015) carton.rotation.y = (reduce ? -0.3 : -0.42) * stickerView;

      // 1. the cutter comes in and slits the tape
      const cutIn = smooth(0.08, 0.13, o), cut = smooth(0.13, 0.25, o), cutOut = smooth(0.25, 0.3, o);
      const tipX = lerp(-W / 2 - 20, W / 2 + 20, cut);
      cutter.visible = cutIn > 0.001 && cutOut < 0.999;
      cutter.position.set(tipX - 52 + cutOut * 120, H + T * 2 + 20 + (1 - cutIn) * 160 + cutOut * 220 - Math.sin(cut * Math.PI) * 4, 4 + (1 - cutIn) * 80);
      cutter.rotation.set(-0.2, 0.15 - cutOut * 0.6, -0.5 + cutIn * 0.18);
      const slitLen = clamp(tipX + W / 2, 0.01, W);
      slit.scale.x = slitLen; slit.position.x = -W / 2 + slitLen / 2;
      slit.visible = cut > 0.001 && o < 0.31;

      // 2. the long flaps fold out, then the short ones
      const fold = (a, b, max) => max * easeOutBack(clamp((o - a) / (b - a)));
      fFront.rotation.x = fold(0.29, 0.38, 205) * DEG;
      fBack.rotation.x = -fold(0.31, 0.40, 205) * DEG;
      fLeft.rotation.z = fold(0.37, 0.45, 200) * DEG;
      fRight.rotation.z = -fold(0.38, 0.46, 200) * DEG;

      // 3. the tissue parts
      tissue.forEach((p) => {
        const a = fold(0.50, 0.545, 158);
        const k = clamp(a / 158);                       // the hinge climbs with the fold
        const u = p.userData;
        p.position.set(lerp(u.x0, u.x1, k), lerp(u.y0, u.y1, k), 0);
        p.rotation.z = u.sign * -a * DEG;               // folded back over the walls
      });

      // 4. tossed out: each thing leaves the box on its own arc and its own
      //    beat, tumbling, and settles in a loose spread; later it is tossed back in
      const back = 0;
      // The selected thing comes forward to the middle of the view. The point
      // is worked out from the camera each frame, because the camera is still
      // moving, and converted into the carton's space, which is where the
      // goods actually live.
      carton.updateMatrixWorld();
      cam.getWorldDirection(focusDir);
      focusPt.copy(cam.position).addScaledVector(focusDir, FOCUS_DIST);
      if (aspect >= 1.25) {                   // the card sits on the right; leave it room
        focusRight.crossVectors(focusDir, cam.up).normalize();
        focusPt.addScaledVector(focusRight, -90);
      }
      carton.worldToLocal(focusPt);
      goods.forEach((h, i) => {
        const u = h.userData, f = u.fling || (u.fling = flingFor(i));
        const s = spot(i, goods.length, u.vh, f);
        // These three pieces have broad, low profiles; lift their resting
        // points clear of the carton rim so they never clip through the box.
        s.y += ({ grits: 90, coaster: 150, guide: 165 }[u.it.key] || 0);
        const raw = clamp((o - f.t0) / f.dur);
        const fly = reduce ? smooth(0, 1, raw) : 1 - Math.pow(1 - raw, 2.6);    // fast out of the box, then air drag
        const q = fly * (1 - back);
        const arc = reduce ? 0 : 4 * q * (1 - q) * f.arc;
        h.position.copy(u.nest).lerp(s, q);
        h.position.y += arc + (reduce ? 0 : Math.sin(t * 0.9 + f.ph) * 5 * q);
        u.hot += ((hot === h ? 1 : 0) - u.hot) * 0.15;
        const tumble = reduce ? 0 : Math.sin(q * Math.PI);
        const face = u.flat ? lerp(0, 1.05, q) : 0;
        h.rotation.set(
          lerp(u.tilt, f.rx, q) + face + tumble * f.sx,
          lerp(u.yaw, -Math.atan2(s.x, 900) + f.ry, q) + tumble * f.sy + (reduce ? 0 : Math.sin(t * 0.4 + f.ph) * 0.14 * q),
          lerp(0, f.rz, q) + tumble * f.sz + (reduce ? 0 : Math.sin(t * 0.7 + f.ph) * 0.03 * q));
        if (u.hot > 0.01) h.rotation.y += Math.sin(t * 2) * 0.25 * u.hot;
        h.scale.setScalar(lerp(1, 1 + (aspect < 1.25 ? -0.08 : 0.14), q) + u.hot * 0.12);
        u.up = q;
        u.lift.forEach((l) => { l.ob.position.y = l.y0 + l.dy * (reduce ? q : smooth(0.35, 1, q)) * (1 - u.foc); });   // lids float off: an exploded view

        // selected: forward and bigger. Everything else shrinks back a little
        // so the one you picked is plainly the subject.
        const want = cardFor === h ? 1 : 0;
        u.foc += (want - u.foc) * (reduce ? 1 : 0.14);
        const dimWant = cardFor && cardFor !== h ? 1 : 0;
        u.dim += (dimWant - u.dim) * (reduce ? 1 : 0.14);
        if (u.foc > 0.002) {
          h.position.lerp(focusPt, u.foc);
          h.rotation.x = lerp(h.rotation.x, u.flat ? -0.5 : 0, u.foc);
          h.rotation.z = lerp(h.rotation.z, 0, u.foc);
          if (!reduce) h.rotation.y += Math.sin(t * 0.45) * 0.3 * u.foc;
          h.scale.multiplyScalar(1 + 0.5 * u.foc);
        }
        if (u.dim > 0.002) h.scale.multiplyScalar(1 - 0.34 * u.dim);
        h.visible = true;
      });
      // studio: while the parts float, the porch falls away to a plain backdrop
      const studio = smooth(0.56, 0.64, o) * (1 - smooth(0.8, 0.87, o));
      // the camera sits further back on narrow screens, so the fog moves back with it
      const fogK = aspect < 0.8 ? 2 : aspect < 1.25 ? 1.45 : 1;
      if (scene.fog) { scene.fog.near = 1700 * fogK; scene.fog.far = 4200 * fogK; }   // no haze over the porch while the goods are up
      if (Math.abs(studio - (sticky._studio || 0)) > 0.002 || (studio === 0 && sticky._studio)) { sticky._studio = studio; sticky.style.setProperty("--studio", studio.toFixed(3)); }
      // The scene floor is warm wood and the section under it is flat cream, so
      // the pin used to end on a hard horizontal line. This fades the bottom of
      // the scene into the page colour, and only at the end: the same fade over
      // the blue sky earlier on would just look like haze.
      const seam = smooth(0.80, 0.97, o);
      if (Math.abs(seam - (sticky._seam || 0)) > 0.004 || (seam === 0 && sticky._seam)) { sticky._seam = seam; sticky.style.setProperty("--seam", seam.toFixed(3)); }

      // 5. The Savannah postcard comes out as soon as the tissue parts. It
      // clears the rim first, turns toward the viewer, then lifts out of the
      // product area before the goods begin their staggered reveal.
      const cardFly = clamp((o - 0.72) / 0.05);
      const cardExit = smooth(0.78, 0.84, o);
      card.visible = o >= 0.72 && o < 0.84;
      const cardStartY = RIM + CH * 0.55 + 8;
      const cardParkY = RIM + CH * 0.55 + 220;
      const cardExitY = aspect < 0.8 ? 820 : cardParkY + 90;
      const cardExitX = aspect >= 1.25 ? -620 : 0;
      const cardLift = reduce ? smooth(0, 1, cardFly) : easeOut(cardFly);
      card.position.set(lerp(0, cardExitX, cardExit),
        lerp(cardStartY, cardParkY, cardLift) + lerp(0, cardExitY - cardParkY, cardExit),
        lerp(12, 80, cardLift));
      if (!reduce && cardFly > 0 && cardFly < 1) card.position.y += Math.sin(cardFly * Math.PI) * 34;
      card.scale.setScalar(lerp(0.9, aspect < 0.8 ? 1.17 : 1.34, cardLift) * (1 - cardExit * 0.22));
      cardAim.position.copy(card.position); cardAim.lookAt(cam.position);
      card.quaternion.copy(qUp).slerp(cardAim.quaternion, smooth(0.08, 0.68, cardFly));
      if (!reduce && cardFly > 0 && cardFly < 1) {
        qTilt.setFromEuler(eTilt.set(easeInOut(cardFly) * Math.PI, 0, Math.sin(cardFly * Math.PI) * 0.12));
        card.quaternion.multiply(qTilt);
      }
      // The print catches a small pointer-following gloss, while its angle stays
      // governed by the scroll reveal rather than rotating under the cursor.
      glare.material.uniforms.uAmt.value += ((tilt.hot ? 0.32 : 0) - glare.material.uniforms.uAmt.value) * 0.12;
      glare.material.uniforms.uPos.value.set(tilt.gx, tilt.gy);
      const phase = o >= 0.84 && o < 1 ? "items" : o >= 0.10 && o < 0.72 ? "reveal" : o >= 0.06 && o < 0.10 ? "ask" : "none";
      if (stage.dataset.phase !== phase) stage.dataset.phase = phase;
      sticky.classList.toggle("is-started", G > 0.03);

      // HUD step (none while the hero is up)
      let si = -1; STEPS.forEach((s, k) => { if (G >= s.at) si = k; });
      setStep(si);

      // camera, with a little head movement from the pointer. On the way down it
      // looks up at the box in the sky and tilts down with it to the doormat.
      pathAt(o);
      setHouse(1);            // the porch stays put; the goods pop up in front of it
      if (dropCam < 1) {
        const e = easeInOut(dropCam);
        tmp.set(0, carton.position.y + 420, 0);          // lower the balloon and carton in the opening frame, below the sticky header
        camLook.lerp(tmp, 1 - smooth(0.55, 1, dropCam));
        // the camera rides down with it: up in the sky at first, then down past the eaves to the porch
        camPos.lerp(V(0, Math.max(260, carton.position.y - 260), 1950), 1 - e);
      }
      pointer.sx += (pointer.nx - pointer.sx) * 0.06; pointer.sy += (pointer.ny - pointer.sy) * 0.06;
      const fanOut = smooth(0.56, 0.64, o) * (1 - smooth(0.8, 0.87, o));
      const far = (aspect < 0.8 ? 1.55 : aspect < 1.25 ? 1.25 : 1) * (1 + fanOut * (aspect < 0.8 ? 0.3 : aspect < 1.25 ? 0.2 : 0.16));
      camLook.y += fanOut * (aspect < 1.25 ? 85 : 45);
      cam.position.copy(camPos).sub(camLook).multiplyScalar(far).add(camLook);
      if (!reduce) {
        cam.position.x += pointer.sx * 46 + Math.sin(t * 0.37) * 2.4 + Math.sin(t * 0.93 + 1.3) * 0.9;
        cam.position.y += pointer.sy * 26 + Math.sin(t * 0.29 + 0.7) * 1.8;
        camLook.x += Math.sin(t * 0.41 + 2.1) * 1.4;
      }
      cam.lookAt(camLook);
      // while a step card is up (wide screens) the scene slides right of it;
      // for the drop and the final reveal it is centred again
      const slide = view.max * smooth(0.04, 0.09, G) * (1 - smooth(0.88, 0.93, o)) * (1 - smooth(0.5, 0.56, o) * (1 - smooth(0.8, 0.87, o)));
      if (slide > 0.5) cam.setViewOffset(view.w, view.h, -slide, 0, view.w, view.h);
      else if (cam.view && cam.view.enabled) cam.clearViewOffset();

      // The month-number face peels off the side, travels to the center of the
      // current camera view, then flips to the city name and holds for a beat.
      carton.updateMatrixWorld(true);
      stickerStart.set(W/2 + stickerDepth/2 + .8,H*.62,0); carton.localToWorld(stickerStart);
      stickerPullPoint.set(W/2 + stickerRadius + 30,H*.62,0); carton.localToWorld(stickerPullPoint);
      stickerWaypoint.set(W/2 + stickerRadius + 30,H + stickerRadius + 40,D/2 + stickerRadius + 30);
      carton.localToWorld(stickerWaypoint);
      carton.getWorldQuaternion(stickerSideQ).multiply(stickerSideLocalQ);
      cam.updateMatrixWorld(true);
      stickerCenterRay.set(0,0,.5).unproject(cam);
      stickerDirection.copy(stickerCenterRay).sub(cam.position).normalize();
      const safeY = carton.position.y + H + stickerRadius + 28;
      const centerDistance = stickerDirection.y < -.05
        ? Math.max(500,(safeY-cam.position.y)/stickerDirection.y) : 1050;
      stickerCenter.copy(cam.position).addScaledVector(stickerDirection,centerDistance);
      stickerRight.setFromMatrixColumn(cam.matrixWorld,0).normalize();
      const halfViewWidth = Math.tan(cam.fov*Math.PI/360)*centerDistance*cam.aspect;
      stickerExitPoint.copy(stickerCenter).addScaledVector(stickerRight,-(halfViewWidth+stickerRadius*1.6));
      stickerAim.position.copy(stickerCenter); stickerAim.lookAt(cam.position);
      stickerFrontQ.copy(stickerAim.quaternion).multiply(stickerRollQ);
      stickerBackQ.copy(stickerFrontQ).multiply(stickerFlipLocalQ);
      stickerGroup.position.copy(stickerStart).lerp(stickerPullPoint,stickerPull);
      stickerGroup.position.y += Math.sin(stickerPull*Math.PI)*10;
      stickerGroup.position.lerp(stickerWaypoint,stickerEscape);
      stickerGroup.position.y += Math.sin(stickerEscape*Math.PI)*24;
      stickerGroup.position.lerp(stickerCenter,stickerTravel);
      stickerGroup.position.y += Math.sin(stickerTravel*Math.PI)*24 + Math.sin(t*105)*5*stickerShake;
      stickerGroup.position.lerp(stickerExitPoint,stickerExit);
      stickerGroup.quaternion.copy(stickerSideQ).slerp(stickerFrontQ,stickerTravel).slerp(stickerBackQ,stickerFlip);
      stickerGroup.rotateZ(Math.sin(t*105)*.04*stickerShake);
      stickerGroup.scale.setScalar(stickerFade);
      stickerGroup.visible = stickerFade > .01;
      stickerGlimmerMat.uniforms.uProgress.value = lerp(-.1,1.1,stickerGlimmerStart);
      stickerGlimmerMat.uniforms.uStrength.value = (reduce?0:.78)*stickerGlimmerStart*(1-smooth(.62,.69,o));

      // hover: only while the goods are up
      hot = null;
      if (pointer.inside && !reduce) {
        ray.setFromCamera({ x: pointer.nx, y: pointer.ny }, cam);
        const shown = goods.filter((h) => h.userData.up > 0.85);
        const hit = shown.length ? ray.intersectObjects(shown, true)[0] : null;
        if (hit) { let o2 = hit.object; while (o2 && !goods.includes(o2)) o2 = o2.parent; hot = o2 || null; }
      }
      // a thing you can open should look like one
      sticky.classList.toggle("is-pointing", !!(hot && hot.userData.it && hot.userData.it.name));
      // The card keeps the pointer-following gloss without pointer-driven rotation.
      tilt.hot = 0; tilt.tx = 0; tilt.ty = 0;
      if (pointer.inside && !reduce && card.visible && card.scale.x > 1.02) {
        ray.setFromCamera({ x: pointer.nx, y: pointer.ny }, cam);
        const ch = ray.intersectObject(card, false)[0];
        if (ch && ch.uv) {
          tilt.hot = 1;
          tilt.gx = ch.uv.x; tilt.gy = ch.uv.y;
        }
      }
      sticky.classList.toggle("is-hovering", !!hot || !!tilt.hot);

      r.render(scene, cam);

      // labels follow their item on screen
      const W2 = sticky.clientWidth / 2, H2 = sticky.clientHeight / 2;
      goods.forEach((h, i) => {
        const el = labels[i];
        if (!el) return;
        const on = h.userData.up > 0.985;
        el.classList.toggle("is-on", on);
        el.classList.toggle("is-hot", hot === h);
        el.tabIndex = on ? 0 : -1;
        if (!on && !el.classList.contains("was-on")) return;
        // Anchor labels to their final layout slots. Following each tossed object
        // made the names bunch together while the camera was still moving.
        tmp.copy(layoutSpots[i]).add(h.userData.center); tmp.y -= h.userData.vh * 0.5 + 155;
        carton.localToWorld(tmp); tmp.project(cam);
        // the coaster's tag would sit under the candle's, so it hangs off to the side
        const lx = tmp.x * W2 + W2, ly = -tmp.y * H2 + H2;
        el.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) translateX(-50%)`;
        const ld = leadEls[i];
        if (ld) {
          ld.classList.toggle("is-on", on);
          anchorV.copy(h.position).add(h.userData.center); anchorV.y -= h.userData.vh * 0.5 * h.scale.y * (h.userData.flat ? 0.7 : 0.4);
          carton.localToWorld(anchorV); anchorV.project(cam);
          const ax = (anchorV.x * W2 + W2).toFixed(1), ay = (-anchorV.y * H2 + H2).toFixed(1);
          const [ln, dot] = ld.children;
          ln.setAttribute("x1", ax); ln.setAttribute("y1", ay); ln.setAttribute("x2", lx.toFixed(1)); ln.setAttribute("y2", (ly - 3).toFixed(1));
          dot.setAttribute("cx", ax); dot.setAttribute("cy", ay);
        }
        el.classList.toggle("was-on", on);
      });
    }

    const view = { w: 1, h: 1, max: 0 };
    function size() {
      const w = sticky.clientWidth, h = sticky.clientHeight;
      if (!w || !h) return;
      r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      r.setSize(w, h, false);
      aspect = w / h;
      cam.aspect = aspect;
      cam.fov = aspect < 1.25 ? 50 : 42;
      view.w = w; view.h = h; view.max = aspect >= 1.25 ? Math.min(w * 0.1, 170) : 0;
      cam.updateProjectionMatrix();
      rebuildLayout();
    }
    addEventListener("resize", size);
    size();
    window.marlowbyOpen = { scene, cam, r, sun, carton, goods, cutter, flaps, snap: () => render(performance.now(), true) }; // testing hook
    return { render, size, sec };
  }


  /* ==========================================================
     Product photos for the grid (rendered once, then the
     temporary renderer is thrown away)
     ========================================================== */
  /* ==========================================================
     Studio renders of the goods, for the home-page belt. Only runs on the
     live-shots build; visitors get the saved WebP files.
     ========================================================== */
  function shootGoods(MAKERS) {
    const imgs = [...document.querySelectorAll("img[data-good]")].filter((i) => MAKERS[i.dataset.good]);
    if (!imgs.length) return;
    const W = 1152, H = 1620;                     // high-resolution portrait product plates
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const r = makeRenderer(c, { preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMappingExposure = 0.98;

    const s = new THREE.Scene();
    s.environment = makeEnvironment(r);
    s.add(new THREE.HemisphereLight(0xFFF8EC, 0x786C5F, 0.62));
    const cam = new THREE.PerspectiveCamera(24, W / H, 1, 3000);
    const key = keyLight(1.05);
    key.position.copy(KEY_DIR).multiplyScalar(600); key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    Object.assign(key.shadow.camera, { left: -260, right: 260, top: 260, bottom: -260, near: 5, far: 2000 });
    key.shadow.bias = -0.0005; key.shadow.radius = 8;
    s.add(key);
    const fill = new THREE.DirectionalLight(0xE3EAF5, 0.38);
    fill.position.set(360, 290, 420); s.add(fill);
    const rim = new THREE.DirectionalLight(0xFFF0D9, 0.28);
    rim.position.set(-340, 340, -420); s.add(rim);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.ShadowMaterial({ opacity: 0.11 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.45, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.4; s.add(blob);

    imgs.forEach((img) => {
      const made = MAKERS[img.dataset.good]();
      const holder = new THREE.Group();
      made.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      holder.add(made.g);
      // A flat thing read end-on is a line, so tip it up to be seen.
      if (made.flat) holder.rotation.x = 78 * DEG;    // stand the printed face up toward the camera
      holder.rotation.y = 26 * DEG;
      s.add(holder);

      // Frame it from what was actually built, so every good fills its card
      // the same amount whatever its size.
      const box = new THREE.Box3().setFromObject(holder);
      const size = box.getSize(new THREE.Vector3());
      const mid = box.getCenter(new THREE.Vector3());
      holder.position.sub(new THREE.Vector3(mid.x, box.min.y, mid.z));   // stand it on the ground
      const tan = Math.tan((cam.fov * Math.PI / 180) / 2);
      const dist = Math.max(size.y / 2 / tan, size.x / 2 / (tan * cam.aspect)) * 1.14;
      cam.position.set(0, size.y * 0.58 + dist * 0.17, dist);
      cam.lookAt(0, size.y * 0.46, 0);
      cam.updateProjectionMatrix();
      blob.scale.set(Math.max(size.x, size.z) * 1.5, Math.max(size.x, size.z) * 1.5, 1);

      r.render(s, cam);
      img.src = c.toDataURL("image/png");
      s.remove(holder);
    });
    r.dispose();
  }

  /* ==========================================================
     Studio renders of each city's skyline, for the route cards. Twelve
     cities were showing twelve photographs of the same carton, so the
     picture on a card said nothing about the place it named.
     ========================================================== */
  function shootSkylines() {
    const imgs = [...document.querySelectorAll("img[data-skyline]")];
    if (!imgs.length || !window.makeSkylineKit || !window.MarlowbySkylines) return;
    const W = 960, H = 720;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const r = makeRenderer(c, { preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(W, H, false);

    const s = new THREE.Scene();
    s.environment = makeEnvironment(r);
    const cam = new THREE.PerspectiveCamera(28, W / H, 1, 6000);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    s.add(new THREE.HemisphereLight(0xFFF8EC, 0x64594D, 0.72));
    const key = keyLight(1.8);
    key.position.copy(KEY_DIR).multiplyScalar(900);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -260, right: 260, top: 300, bottom: -180, near: 10, far: 2200 });
    key.shadow.bias = -0.00025;
    key.shadow.radius = 3;
    s.add(key);
    const fill = new THREE.DirectionalLight(0xD5E0EC, 0.52);
    fill.position.set(420, 360, -520);
    s.add(fill);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1600, 1600),
      new THREE.ShadowMaterial({ opacity: 0.12 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -10;
    ground.receiveShadow = true;
    s.add(ground);

    const geoCache = new Map(), matCache = new Map();
    const mat = (hex, rough) => {
      const k = hex + "|" + rough;
      if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({
        color: srgb(hex), roughness: rough === undefined ? 0.88 : rough, metalness: 0,
        envMapIntensity: 0.55 }));
      return matCache.get(k);
    };
    const geo = (k, make) => { if (!geoCache.has(k)) geoCache.set(k, make()); return geoCache.get(k); };

    imgs.forEach((img) => {
      const build = window.MarlowbySkylines[img.dataset.skyline];
      if (!build) return;
      const g = new THREE.Group();
      s.add(g);
      try { build(window.makeSkylineKit({ THREE: THREE, parent: g, mat: mat, geo: geo })); }
      catch (e) { s.remove(g); return; }

      // Frame it from what was built, so every city fills its card the same.
      const box = new THREE.Box3().setFromObject(g);
      const size = box.getSize(new THREE.Vector3());
      const mid = box.getCenter(new THREE.Vector3());
      g.position.sub(new THREE.Vector3(mid.x, box.min.y, mid.z));
      const baseWidth = Math.max(size.x * 1.12, 220);
      const baseDepth = Math.max(size.z * 1.18, 88);
      const plinth = new THREE.Mesh(
        new THREE.RoundedBoxGeometry(baseWidth, 9, baseDepth, 3, 4),
        new THREE.MeshStandardMaterial({ color: srgb("#CBB894"), roughness: 0.92 })
      );
      plinth.position.set(0, -5.5, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      s.add(plinth);
      const tan = Math.tan((cam.fov * Math.PI / 180) / 2);
      const dist = Math.max(size.y / 2 / tan, baseWidth / 2 / (tan * cam.aspect)) * 1.48;
      cam.position.set(dist * 0.4, size.y * 0.72, dist);
      cam.lookAt(0, size.y * 0.38, 0);
      cam.updateProjectionMatrix();

      r.render(s, cam);
      img.src = c.toDataURL("image/png");
      s.remove(g);
      s.remove(plinth);
    });
    r.dispose();
  }

  function renderProducts() {
    const imgs = document.querySelectorAll("img[data-shot]");
    if (!imgs.length) return;
    const W = 960, H = 800;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const r = makeRenderer(c, { preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const s = new THREE.Scene();
    s.environment = makeEnvironment(r);
    const cam = new THREE.PerspectiveCamera(26, W / H, 10, 5000);
    cam.position.set(0, 210, 820); cam.lookAt(0, 58, 0);
    const key = keyLight(1.3);
    key.position.copy(KEY_DIR).multiplyScalar(900); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -400, right: 400, top: 400, bottom: -400, near: 10, far: 3000 });
    key.shadow.bias = -0.0005; key.shadow.radius = 6;
    s.add(key);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.ShadowMaterial({ opacity: 0.16 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.5, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.5; s.add(blob);

    const shots = {};
    const shoot = (dims, yaw, extra, fixedPlanFrame = false) => {
      const b = makeBox(SAVANNAH, dims);
      b.position.y = dims.h / 2; b.rotation.y = yaw * DEG; s.add(b);
      const dist = fixedPlanFrame ? 700 : 4.1 * Math.max(dims.w, dims.d);
      cam.position.set(0, dist * 0.3, dist); cam.lookAt(0, dims.h * 0.42, 0);
      blob.scale.set(dims.w * 1.25, dims.d * 1.25, 1); blob.rotation.z = yaw * DEG;
      if (extra) extra.forEach((o) => s.add(o));
      r.render(s, cam);
      const url = c.toDataURL("image/png");
      s.remove(b); if (extra) extra.forEach((o) => s.remove(o));
      return url;
    };
    Object.entries(PLANS).forEach(([name, dims]) => {
      shots[name] = shoot(dims, -30, null, true);
      shots[`${name}-b`] = shoot(dims, 52, null, true);
    });
    // A small stack of three boxes, for the tiles
    const a = makeBox(SAVANNAH, PLANS.grandtour); a.position.set(-40, PLANS.grandtour.h / 2, 0); a.rotation.y = -20 * DEG;
    const b2 = makeBox(SHELF[1].meta, PLANS.neighborhood); b2.position.set(-30, PLANS.grandtour.h + BOX.h / 2, 6); b2.rotation.y = -36 * DEG;
    const c3 = makeBox(SHELF[0].meta, PLANS.postcard); c3.position.set(150, PLANS.postcard.h / 2, 40); c3.rotation.y = -48 * DEG;
    blob.scale.set(420, 220, 1); blob.rotation.z = 0;
    [a, b2, c3].forEach((o) => s.add(o));
    cam.position.set(0, 260, 980); cam.lookAt(10, 110, 0);
    r.render(s, cam);
    shots.stack = c.toDataURL("image/png");

    [a, b2, c3].forEach((o) => s.remove(o));

    // One box per route city (home page carousel), each with that city's sticker
    imgs.forEach((img) => {
      if (img.dataset.shot !== "city") return;
      const d = img.dataset, key = `city-${d.num}`;
      if (!shots[key]) {
        const box = makeBox({ city: d.city, state: d.state, num: d.num, accent: d.accent, ink: d.ink || C.navy }, BOX);
        box.position.y = BOX.h / 2; box.rotation.y = -36 * DEG; s.add(box);
        blob.scale.set(BOX.w * 1.25, BOX.d * 1.25, 1); blob.rotation.z = -36 * DEG;
        const dist = 3.1 * BOX.w; cam.position.set(0, dist * 0.3, dist); cam.lookAt(0, BOX.h * 0.42, 0);
        r.render(s, cam); shots[key] = c.toDataURL("image/png"); s.remove(box);
      }
      img.src = shots[key];
    });
    imgs.forEach((img) => { if (shots[img.dataset.shot]) img.src = shots[img.dataset.shot]; });
    r.dispose(); r.forceContextLoss();
  }

  /* ==========================================================
     Live tuning panel (open the page with ?tune)
     ========================================================== */
  function tunePanel() {
    const ranges = {
      follow: [0.02, 0.4, 0.01], endAt: [0.3, 0.8, 0.01], releaseStart: [0, 0.6, 0.01], releaseLen: [0.1, 0.8, 0.01],
      spin: [0, 90, 1], roll: [0, 25, 1], float: [0, 20, 1], floatSpeed: [0.2, 3, 0.1],
      pitchStart: [0, 30, 1], yaw: [-45, 0, 1], contactShadow: [0, 1, 0.05],
    };
    const el = document.createElement("div");
    el.className = "tune";
    el.innerHTML = "<h4>Box drop — motion values</h4>" + Object.entries(ranges).map(([k, [min, max, step]]) =>
      `<label><span>${k}</span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${CFG[k]}"><output>${CFG[k]}</output></label>`
    ).join("") + '<button type="button" data-copy>Copy values as JSON</button><button type="button" data-reset style="background:#fff;margin-top:6px">Reset</button>';
    document.body.appendChild(el);
    el.addEventListener("input", (ev) => {
      const i = ev.target; if (!i.name) return;
      CFG[i.name] = Number(i.value); i.nextElementSibling.value = i.value;
      roomDirty = true;
      try { localStorage.setItem("marlowby-tune", JSON.stringify(CFG)); } catch (e) {}
    });
    el.querySelector("[data-copy]").addEventListener("click", (ev) => {
      const json = JSON.stringify(CFG, null, 2);
      (navigator.clipboard ? navigator.clipboard.writeText(json) : Promise.reject()).then(
        () => { ev.target.textContent = "Copied!"; }, () => { prompt("Copy these values:", json); });
      setTimeout(() => { ev.target.textContent = "Copy values as JSON"; }, 1500);
    });
    el.querySelector("[data-reset]").addEventListener("click", () => {
      try { localStorage.removeItem("marlowby-tune"); } catch (e) {}
      location.reload();
    });
  }

  /* ---------- Go ---------- */
  new ResizeObserver(resize).observe(zone);
  resize();
  root.classList.add("gl-on");
  frame(performance.now(), true);
  driveOpenScene();
  requestAnimationFrame(loop);
  (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(renderProducts);
  (window.requestIdleCallback || ((f) => setTimeout(f, 320)))(shootSkylines);
  if (tuneMode) tunePanel();

  // Testing hook: render the current scroll position immediately.
  window.marlowbySnap = () => { roomDirty = true; frame(performance.now(), true); };
  } // end start()
})();
