"use strict";

/* =========================================================
   Circuit : Yas Marina Circuit (Abu Dhabi, Émirats arabes unis) — Grand Prix d'Abu Dhabi
   5,28 km, 16 virages, sens antihoraire, tracé de 2021 (virages remaniés, virage 9 relevé) :
   ligne droite des stands, virages 1 à 4, épingle du 5, la longue ligne droite arrière, la chicane 6-7,
   la deuxième ligne droite jusqu'au grand gauche relevé (8-9), puis la section de la marina :
   virages 10 à 14, avec le passage SOUS l'hôtel W Abu Dhabi (le pont entre ses deux ailes),
   et les virages 15-16 qui ramènent sur la ligne droite des stands.
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « Yas Marina Circuit »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~1,6 m), à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : sur la ligne droite des stands, devant la tribune principale ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (marina et bras de mer, hôtel W et sa verrière, tribunes,
   Media Centre, hôtels de Yas Island, pelouses, dunes et palmiers), voir js/circuits/abudhabi-data.js.
   La verrière de l'hôtel W est un écran de losanges LED animé (comme la vraie, qui s'illumine à la tombée de la nuit).
   ========================================================= */
CIRCUITS.abudhabi = {
  id: "abudhabi",
  name: "Yas Marina (Abu Dhabi)",
  length: "5,28 km",
  heading: -7.82,
  segments: [
    ["A", "a1", 11105.4, -1.73], ["A", "T1", 36.4, -87.49], ["A", "a2", 114.3, -6.99], ["S", "s11", 172],
    ["A", "T2", 61.6, -56.97], ["A", "a3", 7399.3, -0.51], ["A", "T3", 147.2, 33.72], ["A", "a4", 336.6, 3.9],
    ["A", "a5", 46.9, 19.53], ["A", "T4", 130.4, 30.67], ["A", "a6", 2418.6, -1.65], ["A", "a7", 352.6, -20.36],
    ["A", "a8", 15519.4, -0.91], ["A", "a9", 132.9, -10.35], ["A", "a10", 38, -39.91], ["A", "T5", 32.7, -87.01],
    ["A", "a11", 68.1, -15.56], ["A", "a12", 722.8, -5.71], ["A", "a13", 1321.1, 4.16], ["S", "back", 534],
    ["A", "a14", 1577.3, -5.01], ["A", "a15", 1013.4, 3.73], ["S", "s12", 218.9], ["A", "a16", 40, -11.33],
    ["A", "T6", 20, -94.14], ["A", "a17", 23.8, -10.95], ["S", "a18", 20.2], ["A", "a19", 30.7, 14.91],
    ["A", "T7", 15.6, 59.25], ["A", "a20", 40.9, 8.4], ["S", "s2", 126.5], ["A", "a21", 95.4, -12.31],
    ["A", "a22", 316.5, -15.89], ["A", "a23", 519.2, -8.12], ["A", "a24", 18332.9, -0.85], ["A", "a25", 659.4, -13.01],
    ["A", "a26", 12607.3, -0.74], ["A", "a27", 89.2, -10.6], ["A", "T8", 59.3, -70.77], ["A", "T9", 82.4, -111.79],
    ["A", "a28", 199.7, -5.84], ["S", "s13", 148.1], ["A", "a29", 500, 3.88], ["A", "T10", 68.6, 24.43],
    ["A", "a30", 8946.6, 0.63], ["A", "T11", 60.9, 43.25], ["A", "a31", 2718.9, 1.83], ["A", "a32", 50.1, 4.46],
    ["A", "T12", 20, 84.38], ["A", "a33", 84.8, 5.27], ["A", "a34", 2136.4, -1.73], ["A", "T13", 37.6, -78.38],
    ["A", "a35", 605.5, -6.01], ["A", "a36", 44.5, -28.04], ["A", "T14", 23.2, -33.27], ["A", "a37", 65.8, -16.98],
    ["A", "a38", 216.2, -15.81], ["S", "s14", 144], ["A", "a39", 118.9, 29.92], ["A", "T15", 36.9, 37.29],
    ["S", "s15", 124.2], ["A", "a40", 93.4, 35.58], ["A", "a41", 40.7, 18.29], ["A", "T16", 21.8, 52.56],
    ["A", "a42", 102, 6.74], ["S", "pit", 165]
  ],

  // fin des secteurs (fraction de la longueur du tour) : sortie de l'épingle du 5, sortie du virage 9
  sectors: [0.28, 0.73],
  // 2 zones DRS réelles : la ligne droite arrière (5 -> 6) et la deuxième ligne droite (7 -> 8)
  drsStraights: ["a12", "a13", "back", "a14", "a15", "s12", "s2", "a21", "a22", "a23", "a24", "a25", "a26"],
  // grand gauche du 9, légèrement relevé depuis 2021
  banking: [{ from: "T8", to: "T9", grip: 1.05 }],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "YAS MARINA", back: "ABU DHABI" },
  // tribunes : principale (face aux stands), épingle du 5 (tribune nord) et virage 9 ; les autres viennent d'OSM
  stands: { straights: [[-520, 120]], corners: ["T5", "T9"] },
  // voie des stands à droite, de la sortie du 16 jusqu'avant le virage 1 (px par rapport à la ligne de départ)
  pit: { s0: -560, s1: 1080, bay0: -380, bayGap: 56, building: -480, side: 1, fit: true },
  halfWidth: 46,                 // piste large (~25 m de grille)
  runoff: 0.9,                   // grands dégagements asphaltés (circuit moderne)

  // désert d'Abu Dhabi : sable doré, dégagements en asphalte, murs blancs, palmiers
  theme: {
    ground: "#d9c495", bg: "#d4bd8b", gravel: "#6b6e74", wall: "#eef0f2", pitBuilding: "#f2f3f5",
    trees: ["#3d7a3a", "#4b8a44", "#5a9a4e"], treeDensity: 0,
    dustGround: "214,194,150", dustGravel: "120,120,125"
  }
};

/* =========================================================
   Au-dessus des voitures : le pont de l'hôtel W (sous la verrière) et les passerelles.
   ========================================================= */
(function () {
  const C = CIRCUITS.abudhabi;
  let cache = null;
  C.isUnder = () => true;
  const W = (arr, from) => { const x0 = track.x[0], y0 = track.y[0], out = []; for (let i = from; i + 1 < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
  const boxOf = (pts, m) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m]; };
  function build() {
    const D = typeof ABUDHABI_DATA !== "undefined" ? ABUDHABI_DATA : null;
    const out = { track, decks: [], bridge: null };
    if (!track || !D) return out;
    for (const b of D.bridges) {
      const pts = W(b, 1); if (pts.length < 2) continue;
      const path = new Path2D(); pts.forEach(([x, y], q) => (q ? path.lineTo(x, y) : path.moveTo(x, y)));
      out.decks.push({ path, w: Math.max(14, b[0] * PX_PER_M), foot: b[0] <= 5, box: boxOf(pts, 80) });
    }
    for (const h of D.hotel) if (h[0] === 1) {                  // le pont de l'hôtel au-dessus de la piste
      const pts = W(h, 2), path = new Path2D(); pts.forEach(([x, y], q) => (q ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath();
      out.bridge = { path, box: boxOf(pts, 120) };
    }
    return out;
  }
  C.drawOverlay = function (g, vx0, vy0, vx1, vy1) {
    if (!track) return;
    if (!cache || cache.track !== track) cache = build();
    const inView = (d) => !(d.box[2] < vx0 || d.box[0] > vx1 || d.box[3] < vy0 || d.box[1] > vy1);
    g.save();
    g.lineJoin = "round"; g.lineCap = "butt";
    const vis = cache.decks.filter(inView);
    for (const d of vis) { g.save(); g.translate(10, 13); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = d.w + 6; g.stroke(d.path); g.restore(); }
    for (const d of vis) { g.strokeStyle = d.foot ? "#e2e4e6" : "#8a8c90"; g.lineWidth = d.w + 6; g.stroke(d.path); }
    for (const d of vis) { g.strokeStyle = d.foot ? "#b4b9bf" : "#55585d"; g.lineWidth = d.w; g.stroke(d.path); }
    const b = cache.bridge;
    if (b && inView(b)) {                                       // ombre du pont sur la piste, puis le pont
      g.save(); g.translate(40, 50); g.fillStyle = "rgba(0,0,0,0.4)"; g.fill(b.path); g.restore();
      g.fillStyle = "#cfd5db"; g.fill(b.path);
      g.strokeStyle = "#7d858e"; g.lineWidth = 3; g.stroke(b.path);
    }
    g.restore();
  };
})();

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (ABUDHABI_DATA), placées par rapport à la ligne de départ.
   ========================================================= */
(function () {
  const C = CIRCUITS.abudhabi;
  const ROOFS = ["#ece6d8", "#ddd5c4", "#f4f1ea", "#cfc6b4", "#e5dccb", "#c8c2b6", "#d9d2c0"];
  let H = null;                                          // hôtel W : formes, verrière, lueurs
  const W = (arr, from) => { const x0 = track.x[0], y0 = track.y[0], out = []; for (let i = from || 0; i + 1 < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
  let far = null;
  C.worldBase = (g) => { if (far) { g.fillStyle = "#1f7fa6"; g.fill(far); } };   // la mer au loin

  DecorKit.attach(C, 2009, (k) => {
    const D = typeof ABUDHABI_DATA !== "undefined" ? ABUDHABI_DATA : null;
    const rnd = k.rnd;
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D(), sea = new Path2D();
    far = new Path2D();
    H = null; led = null;
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    if (!D) return;

    // ---- 1) Mer (Khor Yas et la marina) et bassins ----
    for (const r of D.sea) { const pts = W(r); k.poly("sea", pts); k.poly("seaShore", pts); addPath(far, pts); addPath(sea, pts); addPath(blocked, pts); }
    for (const r of D.water) { const pts = W(r); if (!near(pts)) continue; k.poly("seaShore", pts); k.poly("sea", pts); addPath(sea, pts); addPath(blocked, pts); }
    for (let q = 0; q < 1400; q++) {                                    // vaguelettes
      const x = rnd() * track.W, y = rnd() * track.H;
      if (!k.reachable(x, y, 10) || !hit.isPointInPath(sea, x, y)) continue;
      const a = 0.4 + (rnd() - 0.5) * 0.3, l = 10 + rnd() * 18;
      k.line("wave", [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 30);
    }

    // ---- 2) Sol : dunes, pelouses des bords de piste, jardins ----
    for (const r of D.sand) { const pts = W(r); if (near(pts)) k.poly("sand", pts); }
    for (const r of D.urban) { const pts = W(r); if (near(pts)) k.poly("urban", pts); }
    for (const r of D.plaza) { const pts = W(r); if (near(pts)) k.poly("plaza", pts); }
    for (const r of D.golf) { const pts = W(r); if (!near(pts)) continue; k.poly("golf", pts); addPath(green, pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts)) continue; k.poly("lawn", pts); addPath(green, pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts)) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.wood) { const pts = W(r); if (!near(pts)) continue; k.poly("wood", pts); addPath(green, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!near(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
    for (const r of D.pool) { const pts = W(r); if (!near(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }

    // ---- 3) Routes, allées, parkings ----
    for (const p of D.paths) for (const run of runs(W(p))) k.line("path", run, 14);
    for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
      const w = rd[0];
      k.line(w >= 18 ? "roadXL" : w >= 13 ? "roadL" : w >= 9 ? "roadM" : w >= 7 ? "roadS" : "roadXS", run, 70);
      if (w >= 12) k.line("laneLine", run, 70);
    }
    for (const r of D.parking) {
      const pts = W(r); if (!near(pts)) continue;
      k.poly("lot", pts); k.poly("lotLines", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let q = 0; q < Rr * 0.5; q++) {
        const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
        if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.2, 9, 4.5));
      }
    }

    // ---- 4) Bâtiments, tribunes (toiles d'ombrage blanches), Etihad Arena, Ferrari World ----
    const shadow = (pts, lv) => { const off = Math.min(40, 2 + lv * 1.5); k.poly(lv > 12 ? "bShTall" : "bSh", k.shift(pts, off * 0.75, off)); };
    for (const r of D.halls) { const lv = r[0], pts = W(r, 1); if (!near(pts)) continue; shadow(pts, lv); k.poly("hallRoof", pts); k.poly("hallRibs", k.scale(pts, 0.92)); k.poly("bEdge", pts); addPath(blocked, pts); }
    for (const r of D.building) {
      const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
      shadow(pts, lv); k.poly(lv > 12 ? "glass" + Math.floor(rnd() * 3) : "roof" + Math.floor(rnd() * ROOFS.length), pts);
      if (lv > 6) k.poly("roofHi", k.scale(pts, 0.7));
      k.poly("bEdge", pts); addPath(blocked, pts);
    }
    for (const r of D.grand) {
      const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
      shadow(pts, lv + 2); k.poly("grandSeats", pts); k.poly("grandRows", k.scale(pts, 0.96)); k.poly("canopy", k.scale(pts, 0.82)); k.poly("canopyEdge", k.scale(pts, 0.82)); addPath(blocked, pts);
    }
    for (const r of D.landmark) { const lv = r[0], st = r[1], pts = W(r, 2); if (!near(pts)) continue; shadow(pts, lv); k.poly("lm" + st, pts); k.poly("lmEdge", pts); addPath(blocked, pts); }

    // ---- 5) L'hôtel W : tour, aile Marina, socle et pont (la verrière LED est dessinée à chaque image) ----
    const shell = new Path2D(), parts = [];
    for (const h of D.hotel) {
      const kind = h[0], lv = h[1], pts = W(h, 2);
      if (kind !== 1) { shadow(pts, lv); k.poly(kind === 3 ? "hotelPodium" : "hotelBase", pts); k.poly("bEdge", pts); addPath(blocked, pts); }
      if (kind !== 3) { addPath(shell, pts); parts.push(pts); }
    }
    if (parts.length) {
      const all = parts.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
      const c = k.center(all);
      let sxx = 0, syy = 0, sxy = 0; for (const p of all) { const dx = p[0] - c[0], dy = p[1] - c[1]; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
      H = { shell, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], c, ang: 0.5 * Math.atan2(2 * sxy, sxx - syy) };
    }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 6) Yachts amarrés dans la marina (le long des quais, près de l'hôtel) ----
    if (H) {
      for (const r of D.sea) {
        const pts = W(r);
        for (let q = 0; q + 1 < pts.length; q++) {
          const [ax, ay] = pts[q], [bx, by] = pts[q + 1], L = Math.hypot(bx - ax, by - ay);
          for (let d = 20; d < L - 20; d += 34 + rnd() * 30) {
            const x = ax + (bx - ax) * d / L, y = ay + (by - ay) * d / L;
            if (Math.hypot(x - H.c[0], y - H.c[1]) > 1300 || !k.reachable(x, y, 0)) continue;
            const nx = (by - ay) / L, ny = -(bx - ax) / L, len = 40 + rnd() * 70;
            const cx = x + nx * (len / 2 + 6), cy = y + ny * (len / 2 + 6);
            if (!hit.isPointInPath(sea, cx, cy)) continue;
            const a = Math.atan2(ny, nx);
            k.ellipse("boatSh", cx + 6, cy + 8, len / 2, len * 0.17, a);
            k.ellipse("boat", cx, cy, len / 2, len * 0.17, a);
            k.ellipse("boatDeck", cx - Math.cos(a) * len * 0.08, cy - Math.sin(a) * len * 0.08, len * 0.22, len * 0.09, a);
          }
        }
      }
    }

    // ---- 7) Palmiers : alignements, pelouses ----
    const palm = (x, y, r) => {
      const pts = [];
      for (let q = 0; q < 16; q++) { const a = q / 16 * 6.2832 + rnd() * 0.15, rr = q % 2 ? r * 0.35 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      k.poly("treeSh", k.shift(pts, r * 0.7, r * 0.9));
      k.poly("tree" + Math.floor(rnd() * 3), pts);
      k.circle("palmCore", x, y, r * 0.18);
      k.claim(x, y, r * 0.8);
    };
    const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || (l.dist > track.e3[l.i] + 10 && !(track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 150)); };
    for (const tr of D.treerow) for (const run of runs(W(tr))) {
      for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 32));
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 7)) palm(x, y, 11 + rnd() * 4); }
      }
    }
    const STEP = 24;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const inGreen = hit.isPointInPath(green, x, y);
        if (rnd() > (inGreen ? 0.05 : 0.003) || !k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (!inGreen && !k.free(x, y, 40)) continue;
        const r = 9 + rnd() * 6;
        if (!k.clear(x, y, r * 0.8)) continue;
        palm(x, y, r);
      }
    }

    // ---- 8) Noms ----
    for (const [t, nx, ny, sz] of D.names) {
      let x = track.x[0] + nx * PX_PER_M, y = track.y[0] + ny * PX_PER_M;
      if (!k.reachable(x, y, 0) || t === "W ABU DHABI") continue;
      const size = Math.max(18, Math.min(46, sz * PX_PER_M / Math.max(6, t.length) * 0.9));
      // le texte ne doit jamais mordre sur la piste : on l'écarte du tracé jusqu'à trouver de la place
      const hw = size * 0.33 * t.length;
      const fits = (px, py) => [-1, -0.5, 0, 0.5, 1].every((f) => k.free(px + f * hw, py, size * 0.6));
      const l = k.near(x, y), ux = x - track.x[l.i], uy = y - track.y[l.i], ul = Math.hypot(ux, uy) || 1;
      let ok = false;
      for (let step = 0; step <= 40 && !ok; step++) {
        const px = x + ux / ul * step * 8, py = y + uy / ul * step * 8;
        if (fits(px, py)) { x = px; y = py; ok = true; }
      }
      if (!ok) continue;
      k.label(x, y, 0, t, size, "rgba(60,50,35,0.55)", true);
    }
    k.boards(13, 4);
  }, [
    { n: "sea", fill: "#1f7fa6" },
    { n: "seaShore", stroke: "#efe6cf", w: 9 },
    { n: "wave", stroke: "rgba(255,255,255,0.18)", w: 2 },
    { n: "sand", fill: "#e4cf9f" },
    { n: "urban", fill: "rgba(170,160,140,0.25)" },
    { n: "plaza", fill: "#e2d8c4" },
    { n: "golf", fill: "#6aa64a" },
    { n: "lawn", fill: "#7cb457" },
    { n: "park", fill: "#6aa24c" },
    { n: "wood", fill: "#4a8a3c" },
    { n: "pitch", fill: "#5aa040" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "poolEdge", stroke: "#f3eee2", w: 5 },
    { n: "pool", fill: "#3fc2e8" },
    { n: "path", stroke: "#e6dcc6", w: 7 },
    { n: "roadXS", stroke: "#77797d", w: 16 },
    { n: "roadS", stroke: "#6d7075", w: 26 },
    { n: "roadM", stroke: "#64676b", w: 36 },
    { n: "roadL", stroke: "#5c5f64", w: 50 },
    { n: "roadXL", stroke: "#56595e", w: 68 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "lot", fill: "#7e8084" },
    { n: "lotLines", stroke: "rgba(255,255,255,0.35)", w: 1.5 },
    ...["#c0392b", "#f2f2f4", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "boatSh", fill: "rgba(0,0,0,0.22)" },
    { n: "boat", fill: "#fbfbfb", stroke: "#9aa6b2", w: 1.5 },
    { n: "boatDeck", fill: "#d8c3a0" },
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShTall", fill: "rgba(0,0,0,0.3)" },
    { n: "hallRoof", fill: "#e8e4da" },
    { n: "hallRibs", stroke: "rgba(120,110,95,0.3)", w: 2 },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    ...["#7d9cb3", "#8fadc2", "#6c8aa2"].map((c, q) => ({ n: "glass" + q, fill: c })),
    { n: "roofHi", fill: "rgba(255,255,255,0.16)" },
    { n: "lm0", fill: "#c9ccd2" },
    { n: "lm1", fill: "#d22a1e" },
    { n: "lmEdge", stroke: "#4a4f57", w: 2.5 },
    { n: "bEdge", stroke: "rgba(30,35,40,0.45)", w: 1 },
    { n: "grandSeats", fill: "#9aa3ad" },
    { n: "grandRows", stroke: "rgba(40,45,55,0.5)", w: 2, dash: [3, 5] },
    { n: "canopy", fill: "rgba(250,250,250,0.92)" },
    { n: "canopyEdge", stroke: "#c3c8ce", w: 2 },
    { n: "hotelBase", fill: "#bfc6cd" },
    { n: "hotelPodium", fill: "#d6d2c8" },
    { n: "treeSh", fill: "rgba(0,0,0,0.22)" },
    ...["#3d7a3a", "#4b8a44", "#5a9a4e"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "palmCore", fill: "#7a5f3a" },
    ...["#d62828", "#f2f2f2", "#2c8a3c", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);

  /* ---------------------------------------------------------
     La verrière de l'hôtel W (« gridshell ») : des milliers de losanges de verre éclairés par des LED.
     Comme la Sphere de Las Vegas : l'image est calculée en basse résolution (un losange = une couleur),
     agrandie sans lissage, découpée à la forme de l'hôtel, sous la trame des losanges.
     Spectacles enchaînés (fondu) : vague arc-en-ciel, drapeau des Émirats, ondes, damier, scintillement, balayage.
     De jour, le verre reste argenté et les couleurs sont discrètes ; de nuit, tout s'illumine.
     --------------------------------------------------------- */
  const CELL = 7 * PX_PER_M, DUR = 8, FADE = 1.2;          // taille d'un losange (px), durée d'un spectacle (s)
  let led = null, ledG = null, img = null, mask = null, lastT = -1, avg = [255, 255, 255], RW = 0, RH = 0, PXS = 0;
  const hsv = (h, s, v) => { h = ((h % 1) + 1) % 1 * 6; const i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - s * f), u = v * (1 - s * (1 - f)); const c = [[v, u, p], [q, v, p], [p, v, u], [p, q, v], [u, p, v], [v, p, q]][i]; return [c[0] * 255, c[1] * 255, c[2] * 255]; };
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  // (u : le long de l'hôtel, -1..1 ; v : en travers ; i, j : numéro du losange ; t : temps)
  const SHOWS = [
    (u, v, i, j, t) => hsv(u * 0.6 - t * 0.25 + v * 0.1, 0.9, 1),                                       // vague arc-en-ciel
    (u, v, i, j, t) => {                                                                               // drapeau des Émirats qui défile
      const x = ((u * 0.5 + 0.5 - t * 0.12) % 1 + 1) % 1;
      if (x < 0.25) return [206, 17, 38];
      return v < -0.33 ? [0, 132, 61] : v < 0.33 ? [255, 255, 255] : [20, 20, 20];
    },
    (u, v, i, j, t) => { const d = Math.hypot(u * 2.2, v); const w = Math.sin(d * 9 - t * 5); return w > 0.4 ? hsv(0.83 - d * 0.1, 0.8, 1) : [10, 40 + 60 * (w + 1) / 2, 120]; },   // ondes
    (u, v, i, j, t) => ((Math.floor(i / 2 + t * 3) + Math.floor(j / 2)) & 1 ? [245, 245, 245] : [15, 15, 18]),                       // damier qui défile
    (u, v, i, j, t) => { const h = hash(i, j), f = Math.max(0, Math.sin(t * 3 + h * 50)); return f > 0.93 ? [255, 255, 255] : [20 + 60 * h, 40 + 80 * h, 160 + 80 * h]; },   // scintillement
    (u, v, i, j, t) => { const p = (t / DUR) * 3 % 1, x = u * 0.5 + 0.5; return hsv(Math.floor(t / DUR * 3) * 0.29 + (x < p ? 0 : 0.5), 0.85, x < p ? 1 : 0.45); }        // balayage de couleurs
  ];
  function renderLed(t, day) {
    const n = SHOWS.length, k = Math.floor(t / DUR), f = t - k * DUR;
    const A = SHOWS[k % n], B = SHOWS[(k + 1) % n], mix = f > DUR - FADE ? (f - (DUR - FADE)) / FADE : 0;
    const d = img.data, ca = Math.cos(-H.ang), sa = Math.sin(-H.ang);
    const hl = Math.max(H.box[2] - H.box[0], H.box[3] - H.box[1]) / 2, hw = hl * 0.22;
    let sr = 0, sg = 0, sb = 0, cnt = 0;
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const wx = H.box[0] + (x + 0.5) * PXS, wy = H.box[1] + (y + 0.5) * PXS;
      // losanges : grille tournée de 45° par rapport à l'axe de l'hôtel
      const lx = (wx - H.c[0]) * ca - (wy - H.c[1]) * sa, ly = (wx - H.c[0]) * sa + (wy - H.c[1]) * ca;
      const i = Math.floor((lx + ly) / CELL), j = Math.floor((lx - ly) / CELL);
      const cx = (i + j + 1) * CELL / 2, cy = (i - j) * CELL / 2;                 // centre du losange
      const u = cx / hl, v = Math.max(-1, Math.min(1, cy / hw));
      let c = A(u, v, i, j, f);
      if (mix > 0) { const c2 = B(u, v, i, j, f - DUR); c = [c[0] + (c2[0] - c[0]) * mix, c[1] + (c2[1] - c[1]) * mix, c[2] + (c2[2] - c[2]) * mix]; }
      if (day) c = [c[0] * 0.3 + 160, c[1] * 0.3 + 168, c[2] * 0.3 + 178];      // de jour : verre argenté, reflets colorés
      const o = (y * RW + x) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      sr += c[0]; sg += c[1]; sb += c[2]; cnt++;
    }
    ledG.putImageData(img, 0, 0);
    avg = [sr / cnt, sg / cnt, sb / cnt];
  }
  function setup() {
    PXS = 1.6 * PX_PER_M;                                  // un pixel calculé = 1,6 m
    RW = Math.ceil((H.box[2] - H.box[0]) / PXS); RH = Math.ceil((H.box[3] - H.box[1]) / PXS);
    led = document.createElement("canvas"); led.width = RW; led.height = RH;
    ledG = led.getContext("2d"); img = ledG.createImageData(RW, RH);
    // trame des losanges (structure d'acier blanche), dessinée une fois
    const w = Math.ceil(H.box[2] - H.box[0]), h = Math.ceil(H.box[3] - H.box[1]);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d");
    g.translate(-H.box[0], -H.box[1]);
    g.save(); g.clip(H.shell);
    g.translate(H.c[0], H.c[1]); g.rotate(H.ang + Math.PI / 4);
    const L = Math.hypot(w, h), st = CELL / Math.SQRT2;
    g.strokeStyle = "rgba(235,240,245,0.75)"; g.lineWidth = 2;
    g.beginPath();
    for (let q = -L; q <= L; q += st) { g.moveTo(q, -L); g.lineTo(q, L); g.moveTo(-L, q); g.lineTo(L, q); }
    g.stroke();
    g.restore();
    g.strokeStyle = "#e9edf1"; g.lineWidth = 5; g.stroke(H.shell);
    mask = c;
  }
  C.drawEmissive = function (g, x0, y0, x1, y1) {
    if (!H) return;
    const m = 400;
    if (H.box[2] + m < x0 || H.box[0] - m > x1 || H.box[3] + m < y0 || H.box[1] - m > y1) return;
    if (!led) setup();
    const t = performance.now() / 1000, night = weather === "night";
    if (Math.abs(t - lastT) > 0.04) { renderLed(t, !night); lastT = t; }
    const bw = H.box[2] - H.box[0], bh = H.box[3] - H.box[1];
    g.save();
    g.globalCompositeOperation = "source-over";
    g.save(); g.clip(H.shell);
    g.imageSmoothingEnabled = false;
    g.drawImage(led, H.box[0], H.box[1], RW * PXS, RH * PXS);
    g.imageSmoothingEnabled = true;
    g.restore();
    g.drawImage(mask, H.box[0], H.box[1], bw, bh);
    if (night) {                                        // de nuit, la verrière éclaire la marina de sa couleur
      g.globalCompositeOperation = "lighter";
      const col = avg.map((v) => Math.round(v)).join(","), R = Math.max(bw, bh) * 0.8;
      const halo = g.createRadialGradient(H.c[0], H.c[1], R * 0.2, H.c[0], H.c[1], R);
      halo.addColorStop(0, "rgba(" + col + ",0.35)"); halo.addColorStop(1, "rgba(" + col + ",0)");
      g.fillStyle = halo; g.fillRect(H.c[0] - R, H.c[1] - R, 2 * R, 2 * R);
    }
    g.restore();
  };
})();
