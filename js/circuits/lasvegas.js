"use strict";

/* =========================================================
   Circuit : Las Vegas Strip Circuit (États-Unis) — Grand Prix de Las Vegas
   6,20 km, 17 virages, sens antihoraire, circuit urbain de nuit en plein cœur de Las Vegas :
   ligne droite des stands devant le Grand Prix Plaza (bâtiment des stands), épingle du virage 1,
   Koval Lane (longue ligne droite vers le nord), le tour de la Sphere (virages 5 à 9), Sands Avenue
   devant le Venetian, puis la descente du Strip (Las Vegas Boulevard) devant le Palazzo, le Caesars Palace,
   le Bellagio et son lac, Paris et sa tour Eiffel, retour par Harmon Avenue (sous le monorail) jusqu'aux stands.
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « Las Vegas Strip Circuit »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~1,9 m), à l'échelle réelle.
   Numéros des virages : ceux des repères officiels d'OpenStreetMap (T1 à T17).
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne de départ réelle ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (casinos, Sphere, grande roue High Roller, lac du Bellagio,
   piscines, parkings, et le monorail et les passerelles dessinés au-dessus des voitures),
   voir js/circuits/lasvegas-data.js. De nuit, la Sphere et les casinos s'illuminent.
   ========================================================= */
CIRCUITS.lasvegas = {
  id: "lasvegas",
  name: "Las Vegas Strip (États-Unis)",
  length: "6,20 km",
  heading: -48.07,
  segments: [
    ["S", "pit", 177.9], ["A", "a1", 102.5, -12.08], ["A", "T1", 31.8, -72.48], ["A", "a2", 65.3, -26.77],
    ["A", "T2", 91.6, -48.28], ["A", "a3", 171.2, -16.43], ["A", "a4", 17410.6, 0.09], ["A", "T3", 72.2, 52.82],
    ["A", "T4", 107.4, 52.95], ["A", "a5", 1083.8, 0.61], ["A", "a6", 31.8, 26.31], ["A", "a7", 48501.1, 0.514],
    ["S", "koval", 2], ["A", "a7b", 48501.1, 0.514], ["A", "T5", 14.8, 89.74], ["A", "a8", 10836.3, 1.22],
    ["A", "a9", 199.7, -2.27], ["A", "a10", 17.3, -29.48], ["A", "T6", 183.7, -59.56], ["A", "T7", 12, -75.68],
    ["A", "a11", 452.1, 1.36], ["A", "T8", 41.2, 71.67], ["A", "a12", 66, 26.04], ["A", "a13", 666.2, 3.62],
    ["A", "a14", 46.1, -24.46], ["A", "a15", 3231.1, -0.45], ["A", "T9", 12, -90.61], ["S", "sands", 306.9],
    ["A", "a16", 12.1, 58.37], ["A", "a17", 1225.2, -0.43], ["A", "a18", 13.3, -53.53], ["A", "a19", 1023.7, -2.4],
    ["A", "a20", 93.2, 9.84], ["A", "a21", 5224.4, 0.26], ["A", "a22", 92.8, 27.98], ["A", "a23", 484.3, 5.1],
    ["A", "T10", 95.4, 16.67], ["A", "a24", 423.3, 6.68], ["S", "s3", 90], ["A", "a25", 193.1, -9.5],
    ["A", "T11", 86.9, -16.61], ["A", "a26", 1107, -2.33], ["A", "a27", 107.7, -20.88], ["A", "a28", 427, -8.03],
    ["A", "a29", 1052.6, -4.69], ["A", "T12", 14.1, -69.29], ["A", "a30", 339.5, -1.76], ["A", "a31", 6150.7, 3.45],
    ["A", "a32", 709.4, -12.59], ["A", "a33", 5846, -0.95], ["A", "T13", 1203.4, -16.35], ["S", "s4", 266.4],
    ["A", "a34", 243.7, 2.35], ["A", "a35", 23760.3, -0.783], ["S", "strip", 2], ["A", "a35b", 23760.3, -0.783],
    ["A", "T14", 15, -45.06], ["S", "s5", 56.25], ["A", "T15", 456.8, -5.77], ["A", "T16", 62.8, -35.15],
    ["A", "a36", 827.1, -3.46], ["A", "a37", 33688.4, -0.548], ["S", "harmon", 2], ["A", "a37b", 33688.4, -0.548],
    ["A", "T17", 71.3, -20.41], ["A", "a38", 1299, -2.67], ["A", "a39", 115.5, -25.09], ["S", "s6", 125.85]
  ],

  // fin des secteurs (fraction de la longueur du tour) : Sands Avenue, puis le bas du Strip
  sectors: [0.37, 0.72],
  // 2 zones DRS réelles : Koval Lane (virage 4 -> 5) et le Strip (virage 12 -> 14)
  drsStraights: ["a7", "koval", "a7b", "a30", "a31", "a32", "a33", "T13", "s4", "a34", "a35", "strip", "a35b"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a7b", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15",
    "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31",
    "a32", "a33", "a34", "a35", "a35b", "a36", "a37", "a37b", "a38", "a39"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "LAS VEGAS", koval: "Koval Lane", sands: "Sands Avenue", strip: "The Strip", harmon: "Harmon Avenue" },
  // tribunes : face aux stands (Grand Prix Plaza) et virages emblématiques (épingle, Sphere, Strip, Harmon)
  stands: { straights: [[-650, 130]], corners: ["T1", "T4", "T7", "T12", "T14", "T17"] },
  // voie des stands à gauche, du virage 17 jusqu'avant le virage 1 (px par rapport à la ligne de départ)
  pit: { s0: -800, s1: 700, bay0: -560, bayGap: 56, building: -620, side: -1, fit: true },
  halfWidth: 44,                 // larges avenues de Las Vegas (~24 m), murs en béton tout du long
  runoff: 0.2,                   // circuit urbain : quelques dégagements aux virages 1, 12 et 14
  chunkReach: 700,               // casinos et lac du Bellagio dessinés plus loin autour de la piste
  air: 0.97,                     // 620 m d'altitude, mais nuit froide : air un peu moins dense (peu d'appui)

  // désert du Nevada : terrains sableux, béton clair, murs blancs, palmiers
  theme: {
    ground: "#b9a77f", bg: "#ad9b74", gravel: "#d6c6a1", wall: "#eceef0", pitBuilding: "#f4f4f2",
    trees: ["#3f7a3a", "#4c8a43", "#5a9a4c"], treeDensity: 0,
    dustGround: "190,170,130", dustGravel: "214,198,161"
  }
};

/* =========================================================
   Au-dessus des voitures : le monorail de Las Vegas (sur pylônes, au-dessus d'Harmon et de Sands Avenue)
   et les passerelles et ponts piétons (traversées du Strip, accès aux casinos).
   ========================================================= */
(function () {
  const C = CIRCUITS.lasvegas;
  let cache = null;
  C.isUnder = () => true;
  const D = () => (typeof LASVEGAS_DATA !== "undefined" ? LASVEGAS_DATA : null);
  function lineOf(arr, from) {
    const x0 = track.x[0], y0 = track.y[0], pts = [];
    for (let q = from; q + 1 < arr.length; q += 2) pts.push([x0 + arr[q] * PX_PER_M, y0 + arr[q + 1] * PX_PER_M]);
    return pts;
  }
  function deck(pts, w, kind) {
    const path = new Path2D(); pts.forEach(([x, y], q) => (q ? path.lineTo(x, y) : path.moveTo(x, y)));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { path, pts, w, kind, box: [Math.min(...xs) - 80, Math.min(...ys) - 80, Math.max(...xs) + 80, Math.max(...ys) + 80] };
  }
  function build() {
    const out = { track, decks: [], mono: [] };
    const d = D();
    if (!track || !d) return out;
    for (const b of d.bridges) {
      const pts = lineOf(b, 1); if (pts.length < 2) continue;
      out.decks.push(deck(pts, Math.max(14, b[0] * PX_PER_M), b[0] <= 6 ? "foot" : "road"));
    }
    out.decks.sort((a, b) => b.w - a.w);
    for (const m of d.monorail) { const pts = lineOf(m, 0); if (pts.length > 1) out.mono.push(deck(pts, 3.2 * PX_PER_M, "mono")); }
    // pylônes du monorail : tous les ~35 m
    for (const m of out.mono) {
      const piers = new Path2D(); let acc = 0;
      for (let q = 1; q < m.pts.length; q++) {
        const [ax, ay] = m.pts[q - 1], [bx, by] = m.pts[q], L = Math.hypot(bx - ax, by - ay);
        for (; acc < L; acc += 35 * PX_PER_M) { const f = acc / L, x = ax + (bx - ax) * f, y = ay + (by - ay) * f; piers.moveTo(x + 9, y); piers.arc(x, y, 9, 0, 6.2832); }
        acc -= L;
      }
      m.piers = piers;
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
    for (const d of vis) { g.save(); g.translate(10, 13); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = d.w + 6; g.stroke(d.path); g.restore(); }   // ombre sur la piste
    for (const d of vis) { g.strokeStyle = d.kind === "foot" ? "#d9dcdf" : "#8a8c90"; g.lineWidth = d.w + 6; g.stroke(d.path); }   // parapets
    for (const d of vis) { g.strokeStyle = d.kind === "foot" ? "#a7aeb6" : "#55585d"; g.lineWidth = d.w; g.stroke(d.path); }       // tablier
    for (const d of vis) if (d.w > 30) { g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1.5; g.setLineDash([14, 18]); g.stroke(d.path); g.setLineDash([]); }
    // monorail : ombre portée (il est haut), poutre de béton, et le rail de guidage
    const mono = cache.mono.filter(inView);
    for (const m of mono) { g.save(); g.translate(26, 32); g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = m.w + 4; g.stroke(m.path); g.restore(); }
    for (const m of mono) {
      g.fillStyle = "#9a9da2"; g.fill(m.piers);
      g.strokeStyle = "#c9ccd0"; g.lineWidth = m.w + 4; g.stroke(m.path);
      g.strokeStyle = "#7b7f86"; g.lineWidth = m.w * 0.35; g.stroke(m.path);
    }
    g.restore();
  };
})();

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (LASVEGAS_DATA), placées par rapport à la ligne de départ.
   ========================================================= */
(function () {
  const C = CIRCUITS.lasvegas;
  const ROOFS = ["#ddd6c8", "#cbc3b2", "#e9e4d8", "#bdb5a6", "#aaa398", "#d8c7a7", "#c4ccd2"];
  // casinos célèbres (style des landmarks) : tour Eiffel, ballon de Paris, Grand Prix Plaza, Wynn, Bellagio,
  // Caesars Palace, Venetian / Palazzo, Trump, Cosmopolitan / Aria, Planet Hollywood / Paris, Treasure Island, LINQ
  const LM = ["#7d5a43", "#2f56a8", "#f6f6f4", "#a9824f", "#e8dcc2", "#f2ede2", "#e3d0aa", "#d4aa3c", "#6c8ba3", "#d1cbc1", "#c8b99c", "#cdbfa8"];
  // lueur de nuit de chaque style (néons et façades éclairées)
  const GLOW = ["255,170,90", "90,140,255", "255,255,255", "255,190,110", "255,225,170", "255,235,200", "255,205,140", "255,200,80", "150,110,255", "255,120,200", "255,150,90", "120,220,255"];
  let night = null;                                    // lueurs de nuit (préparées avec le décor)
  const W = (arr, from) => { const x0 = track.x[0], y0 = track.y[0], out = []; for (let i = from || 0; i + 1 < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };

  DecorKit.attach(C, 2023, (k) => {
    const D = typeof LASVEGAS_DATA !== "undefined" ? LASVEGAS_DATA : null;
    const rnd = k.rnd;
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D();
    night = { glows: [], sphere: null };
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    if (!D) return;

    // ---- 1) Sol : terrains vagues du désert, quartiers, places, parcs, golf du Wynn ----
    for (const r of D.dirt) { const pts = W(r); if (near(pts)) k.poly("dirt", pts); }
    for (const r of D.urban) { const pts = W(r); if (near(pts)) k.poly("urban", pts); }
    for (const r of D.scrub) { const pts = W(r); if (near(pts)) k.poly("scrub", pts); }
    for (const r of D.plaza) { const pts = W(r); if (near(pts)) k.poly("plaza", pts); }
    for (const r of D.golf) { const pts = W(r); if (!near(pts)) continue; k.poly("golf", pts); addPath(green, pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts)) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts)) continue; k.poly("lawn", pts); addPath(green, pts); }
    for (const r of D.wood) { const pts = W(r); if (!near(pts)) continue; k.poly("wood", pts); addPath(green, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!near(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }

    // ---- 2) Eau : lac du Bellagio (fontaines), Lake of Dreams du Wynn, piscines des hôtels ----
    for (const r of D.water) {
      const pts = W(r); if (!near(pts)) continue;
      k.poly("shore", pts); k.poly("water", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let q = 0; q < Rr * 0.25; q++) {                        // reflets
        const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
        if (!hit.isPointInPath(pp, x, y)) continue;
        const a = 0.3 + (rnd() - 0.5) * 0.3, l = 10 + rnd() * 16;
        k.line("wave", [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 30);
      }
      if (Rr > 300) {                                              // jets des fontaines (lac du Bellagio)
        for (let q = 0; q < 70; q++) {
          const x = c[0] + (rnd() - 0.5) * 1.6 * Rr, y = c[1] + (rnd() - 0.5) * 1.6 * Rr;
          if (hit.isPointInPath(pp, x, y)) k.circle("jet", x, y, 3 + rnd() * 3);
        }
      }
    }
    for (const r of D.fountain) { const pts = W(r); if (near(pts)) { k.poly("poolEdge", pts); k.poly("fountain", pts); } }
    for (const r of D.pool) { const pts = W(r); if (!near(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }

    // ---- 3) Rues, avenues, allées ----
    for (const p of D.paths) for (const run of runs(W(p))) k.line("path", run, 14);
    for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
      const w = rd[0];
      k.line(w >= 22 ? "roadXL" : w >= 15 ? "roadL" : w >= 10 ? "roadM" : w >= 7 ? "roadS" : "roadXS", run, 70);
      if (w >= 13) k.line("laneLine", run, 70);
    }
    for (const r of D.parking) {
      const pts = W(r); if (!near(pts)) continue;
      k.poly("lot", pts); k.poly("lotLines", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let q = 0; q < Rr * 0.6; q++) {
        const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
        if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.35, 9, 4.5));
      }
    }

    // ---- 4) Bâtiments : tours des casinos, halls (centres de congrès), parkings à étages ----
    const shadow = (pts, lv) => { const off = Math.min(46, 2 + lv * 1.4); k.poly(lv > 14 ? "bShTall" : "bSh", k.shift(pts, off * 0.75, off)); };
    const glow = (pts, lv, col) => {
      if (lv < 6) return;
      const c = k.center(pts);
      if (!k.reachable(c[0], c[1], 0)) return;               // trop loin : le décor n'y est pas dessiné
      const R = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      night.glows.push({ x: c[0], y: c[1], r: Math.min(420, R * 0.9 + lv * 3), col, a: Math.min(0.5, 0.12 + lv * 0.008) });
    };
    for (const r of D.halls) {
      const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
      shadow(pts, lv); k.poly("hallRoof", pts); k.poly("hallRibs", k.scale(pts, 0.92)); k.poly("bEdge", pts); addPath(blocked, pts);
    }
    for (const r of D.garage) {
      const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
      shadow(pts, lv); k.poly("garage", pts); k.poly("garageLines", k.scale(pts, 0.9)); k.poly("bEdge", pts); addPath(blocked, pts);
    }
    for (const r of D.building) {
      const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
      shadow(pts, lv);
      k.poly(lv > 15 ? "glass" + Math.floor(rnd() * 3) : "roof" + Math.floor(rnd() * ROOFS.length), pts);
      if (lv > 8) k.poly("roofHi", k.scale(pts, 0.7));
      k.poly("bEdge", pts); addPath(blocked, pts);
      glow(pts, lv, rnd() < 0.5 ? "255,210,150" : "170,190,255");
    }
    const lmPts = [];
    for (const r of D.landmark) {
      const lv = r[0], st = r[1], pts = W(r, 2); if (!near(pts)) continue;
      shadow(pts, lv);
      k.poly("lm" + st, pts);
      if (lv > 10 && st !== 0) k.poly("roofHi", k.scale(pts, 0.75));
      k.poly("lmEdge", pts); addPath(blocked, pts);
      lmPts.push({ st, lv, pts });
      glow(pts, Math.max(lv, 10), GLOW[st]);
    }
    // tour Eiffel (Paris) : treillis vu de dessus ; ballon de Paris : rayures
    for (const L of lmPts) {
      if (L.st === 0) {
        const c = k.center(L.pts), R = Math.max(...L.pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        for (let q = 0; q < L.pts.length; q++) k.line("lattice", [L.pts[q], c], 4);
        k.poly("lattice", k.scale(L.pts, 0.55)); k.poly("lattice", k.scale(L.pts, 0.25));
        k.circle("eiffelTop", c[0], c[1], Math.max(5, R * 0.08));
      } else if (L.st === 1) {
        const c = k.center(L.pts), R = Math.max(...L.pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        for (let q = 0; q < 6; q++) { const a = q / 6 * Math.PI; k.line("balloonStripe", [[c[0] - Math.cos(a) * R, c[1] - Math.sin(a) * R], [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]], 4); }
      }
    }
    // écrans géants de la tribune principale (Grand Prix Plaza)
    for (const r of D.screens) { const pts = W(r); if (near(pts)) { k.poly("screen", pts); k.poly("screenEdge", pts); } }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 5) La Sphere (157 m de diamètre, couverte d'écrans LED) et la grande roue High Roller ----
    if (D.sphere) {
      const [sx, sy, sr] = D.sphere, x = track.x[0] + sx * PX_PER_M, y = track.y[0] + sy * PX_PER_M, r = sr * PX_PER_M;
      k.circle("bShTall", x + 60, y + 75, r);
      night.sphere = { x, y, r };
      k.claim(x, y, r);
    }
    const wh = D.wheel && [track.x[0] + D.wheel[0] * PX_PER_M, track.y[0] + D.wheel[1] * PX_PER_M];
    if (wh && k.reachable(wh[0], wh[1], 79 * PX_PER_M)) {
      const wa = D.wheel[2], [x, y] = wh, R = 79 * PX_PER_M;
      const ux = Math.cos(wa), uy = Math.sin(wa);
      const A = [x - ux * R, y - uy * R], B = [x + ux * R, y + uy * R];
      k.line("wheelShadow", [[A[0] + 80, A[1] + 100], [B[0] + 80, B[1] + 100]], 30);
      k.line("wheelRim", [A, B], 30);
      k.poly("wheelHub", k.oRect(x, y, wa + Math.PI / 2, 40, 22));
      for (let q = 0; q < 28; q++) {                            // 28 cabines sphériques autour de la roue
        const t = q / 28 * Math.PI * 2, d = Math.cos(t) * R;
        k.ellipse("wheelCab", x + ux * d, y + uy * d, 7, 7 + Math.abs(Math.sin(t)) * 9, wa + Math.PI / 2);
      }
      night.glows.push({ x, y, r: R * 0.9, col: "255,60,150", a: 0.35 });
    }

    // ---- 6) Palmiers : alignements des avenues, jardins des hôtels ----
    const palm = (x, y, r) => {
      const pts = [];
      for (let q = 0; q < 16; q++) { const a = q / 16 * 6.2832 + rnd() * 0.15, rr = q % 2 ? r * 0.35 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      k.poly("treeSh", k.shift(pts, r * 0.7, r * 0.9));
      k.poly("tree" + Math.floor(rnd() * 3), pts);
      k.circle("palmCore", x, y, r * 0.18);
      k.claim(x, y, r * 0.8);
    };
    const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || (l.dist > track.e3[l.i] + 10 && !(track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 130)); };
    for (const tr of D.treerow) for (const run of runs(W(tr))) {
      for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 30));
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 7)) palm(x, y, 11 + rnd() * 4); }
      }
    }
    // palmiers le long du Strip et des grandes avenues (terre-pleins et trottoirs)
    for (const rd of D.roads) {
      if (rd[0] < 18) continue;
      for (const run of runs(W(rd, 1))) for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], L = Math.hypot(bx - ax, by - ay), n = Math.floor(L / 55);
        const nx = -(by - ay) / L, ny = (bx - ax) / L, off = rd[0] * PX_PER_M * 0.5 + 14;
        for (let s = 0; s < n; s++) for (const sg of [-1, 1]) {
          const x = ax + (bx - ax) * (s + 0.5) / n + nx * off * sg, y = ay + (by - ay) * (s + 0.5) / n + ny * off * sg;
          if (rnd() < 0.6 && roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 8)) palm(x, y, 10 + rnd() * 4);
        }
      }
    }
    const STEP = 22;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const inGreen = hit.isPointInPath(green, x, y);
        if (rnd() > (inGreen ? 0.25 : 0.004) || !k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (!inGreen && !k.free(x, y, 40)) continue;
        const r = 9 + rnd() * 6;
        if (!k.clear(x, y, r * 0.8)) continue;
        palm(x, y, r);
      }
    }

    // ---- 7) Noms des casinos sur les toits ----
    for (const [t, nx, ny, sz] of D.names) {
      const x = track.x[0] + nx * PX_PER_M, y = track.y[0] + ny * PX_PER_M;
      if (!k.reachable(x, y, 0)) continue;
      const size = Math.max(22, Math.min(54, sz * PX_PER_M / Math.max(6, t.length) * 0.9));
      k.label(x, y, 0, t, size, "rgba(70,45,20,0.55)", true);
    }
    k.boards(13, 4);
  }, [
    { n: "dirt", fill: "#cbb588" },
    { n: "urban", fill: "rgba(165,160,150,0.3)" },
    { n: "scrub", fill: "rgba(120,125,70,0.35)" },
    { n: "plaza", fill: "#d9cfbd" },
    { n: "golf", fill: "#5e9d45" },
    { n: "park", fill: "#6aa24c" },
    { n: "lawn", fill: "#78b254" },
    { n: "wood", fill: "#467f38" },
    { n: "pitch", fill: "#5aa040" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "shore", stroke: "#e6dfcc", w: 9 },
    { n: "water", fill: "#2f8fb5" },
    { n: "wave", stroke: "rgba(255,255,255,0.2)", w: 2 },
    { n: "jet", fill: "rgba(255,255,255,0.75)" },
    { n: "poolEdge", stroke: "#f3eee2", w: 5 },
    { n: "fountain", fill: "#63c8ea" },
    { n: "pool", fill: "#3fc2e8" },
    { n: "path", stroke: "#ddd3c0", w: 7 },
    { n: "roadXS", stroke: "#75777b", w: 16 },
    { n: "roadS", stroke: "#6b6e73", w: 26 },
    { n: "roadM", stroke: "#626569", w: 38 },
    { n: "roadL", stroke: "#5a5d62", w: 56 },
    { n: "roadXL", stroke: "#54575c", w: 84 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "lot", fill: "#7c7e82" },
    { n: "lotLines", stroke: "rgba(255,255,255,0.35)", w: 1.5 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShTall", fill: "rgba(0,0,0,0.3)" },
    { n: "hallRoof", fill: "#e2ddd2" },
    { n: "hallRibs", stroke: "rgba(120,110,95,0.3)", w: 2 },
    { n: "garage", fill: "#a3a39f" },
    { n: "garageLines", stroke: "rgba(255,255,255,0.4)", w: 1.5, dash: [10, 8] },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    ...["#7d98ad", "#8fa8bb", "#6b879d"].map((c, q) => ({ n: "glass" + q, fill: c })),
    ...LM.map((c, q) => ({ n: "lm" + q, fill: c })),
    { n: "roofHi", fill: "rgba(255,255,255,0.14)" },
    { n: "lmEdge", stroke: "#5e4a30", w: 2.5 },
    { n: "bEdge", stroke: "rgba(30,35,40,0.45)", w: 1 },
    { n: "lattice", stroke: "#4a3324", w: 3 },
    { n: "eiffelTop", fill: "#e9c27a" },
    { n: "balloonStripe", stroke: "rgba(255,255,255,0.6)", w: 4 },
    { n: "screen", fill: "#15171c" },
    { n: "screenEdge", stroke: "#3a7bd5", w: 3 },
    { n: "treeSh", fill: "rgba(0,0,0,0.22)" },
    ...["#3f7a3a", "#4c8a43", "#5a9a4c"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "palmCore", fill: "#7a5f3a" },
    { n: "wheelShadow", stroke: "rgba(0,0,0,0.28)", w: 18, after: true },
    { n: "wheelRim", stroke: "#e8eaee", w: 12, after: true },
    { n: "wheelHub", fill: "#9aa0a8", after: true },
    { n: "wheelCab", fill: "#bfe3f5", stroke: "#ffffff", w: 2, after: true },
    ...["#d62828", "#f2f2f2", "#2c8a3c", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);

  // Socle de la Sphere dans le décor (l'écran LED lui-même est dessiné à chaque image, voir plus bas)
  C.decorTop = function (g) {
    const s = night && night.sphere;
    if (!s) return;
    g.save();
    g.fillStyle = "#14121c"; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.2832); g.fill();
    g.restore();
  };

  /* ---------------------------------------------------------
     La Sphere : écran LED animé (comme la vraie, couverte de 1,2 million de diodes).
     L'image est calculée pixel par pixel dans une petite toile (RES x RES), vue comme une boule
     en 3D qui tourne, puis agrandie sans lissage (effet LED) sous une trame de diodes.
     Spectacles enchaînés (fondu entre chaque) : planète, drapeau à damier, plasma arc-en-ciel,
     smiley, boule disco, texte défilant, feux de départ F1.
     --------------------------------------------------------- */
  const RES = 112, DUR = 9, FADE = 1.2;
  let led = null, ledG = null, img = null, mask = null, lastT = -1, avg = [255, 255, 255];
  const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  function hsv(h, sv, v) {                               // h en tours (0..1)
    h = ((h % 1) + 1) % 1 * 6; const i = Math.floor(h), f = h - i;
    const p = v * (1 - sv), q = v * (1 - sv * f), u = v * (1 - sv * (1 - f));
    const c = [[v, u, p], [q, v, p], [p, v, u], [p, q, v], [u, p, v], [v, p, q]][i];
    return [c[0] * 255, c[1] * 255, c[2] * 255];
  }
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  // texte qui défile autour de l'équateur
  let txt = null;
  function textTex() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 96;
    const g = c.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 96);
    g.font = "bold 70px Arial"; g.textBaseline = "middle"; g.fillStyle = "#fff";
    const t = "LAS VEGAS ★ GRAND PRIX ★ ", w = g.measureText(t).width;
    for (let x = 0; x < 1024; x += w) g.fillText(t, x, 50);
    txt = { d: g.getImageData(0, 0, 1024, 96).data, w: 1024, h: 96 };
  }
  // Chaque spectacle : (lon, lat, z, u, v, t) -> [r, g, b]   (lon/lat : coordonnées sur la boule qui tourne)
  const SHOWS = [
    function planet(lon, lat, z, u, v, t) {
      const n = Math.sin(lon * 3 + Math.sin(lat * 4) * 1.3) * Math.cos(lat * 2.5 - lon * 0.7) + 0.45 * Math.sin(lon * 7 + lat * 5);
      let c = n > 0.35 ? (Math.abs(lat) > 0.9 ? [190, 170, 110] : [60, 150, 70]) : [25, 85, 190];
      if (Math.abs(lat) > 1.2) c = [235, 240, 250];                                  // calottes glaciaires
      const cl = Math.sin(lon * 5 + t * 0.6 + Math.sin(lat * 6)) * Math.sin(lat * 7 - t * 0.3);
      if (cl > 0.55) c = [c[0] * 0.3 + 178, c[1] * 0.3 + 178, c[2] * 0.3 + 178];      // nuages
      return c;
    },
    function checkered(lon, lat, z, u, v, t) {
      const w = Math.sin(lon * 2 - t * 3) * 0.25;                                     // le drapeau ondule
      const a = Math.floor((lon + w) * 6 / Math.PI), b = Math.floor((lat + w * 0.6) * 6 / Math.PI);
      const k = 0.75 + 0.25 * Math.sin(lon * 2 - t * 3 + 1);
      return (a + b) & 1 ? [255 * k, 255 * k, 255 * k] : [18, 18, 22];
    },
    function plasma(lon, lat, z, u, v, t) {
      const p = Math.sin(u * 5 + t) + Math.sin(v * 4 - t * 1.3) + Math.sin((u + v) * 3 + t * 0.7) + Math.sin(Math.hypot(u, v) * 8 - t * 2);
      return hsv(p / 8 + t * 0.05, 0.85, 1);
    },
    function smiley(lon, lat, z, u, v, t) {
      const x = (u + Math.sin(t * 1.3) * 0.08) * 1.15, y = -v * 1.15 + Math.sin(t * 2.1) * 0.04;   // toujours face à la caméra, avec un léger dandinement
      const blink = (t % 3.2) < 0.18 ? 0.15 : 1;
      const eye = (ex) => ((x - ex) / 0.13) ** 2 + ((y - 0.3) / (0.2 * blink)) ** 2 < 1;
      const d = Math.hypot(x, y - 0.12);
      if (Math.abs(x) < 1.15 && Math.abs(y) < 1.15) {
        if (eye(-0.38) || eye(0.38)) return [40, 25, 10];
        if (Math.abs(d - 0.62) < 0.08 && y < -0.05) return [40, 25, 10];
        if (Math.hypot(x, y) < 1.1) return [255, 205, 30];
      }
      return [255, 170, 0];
    },
    function disco(lon, lat, z, u, v, t) {
      const a = Math.floor(lon * 24 / (Math.PI * 2)), b = Math.floor(lat * 10 / Math.PI);
      const h = hash(((a % 24) + 24) % 24, b), sp = Math.max(0, Math.sin(t * 4 + h * 40));
      const base = 90 + h * 90;
      if (sp > 0.96) return hsv(h + t * 0.1, 0.4, 1);                                 // éclats colorés
      return [base, base, base + 20];
    },
    function scroll(lon, lat, z, u, v, t) {
      if (!txt) textTex();
      const yy = (0.5 - lat / 0.9) * txt.h;
      const bg = [10, 15 + 30 * (1 - Math.abs(lat)), 60 + 60 * (1 - Math.abs(lat))];
      if (hash(Math.floor(lon * 30), Math.floor(lat * 30)) > 0.985) return [255, 255, 255];   // étoiles
      if (yy < 0 || yy >= txt.h) return bg;
      const xx = Math.floor(((((lon - t * 0.35) / (Math.PI * 2)) % 1 + 1) % 1) * txt.w);
      const k = txt.d[(Math.floor(yy) * txt.w + xx) * 4] / 255;
      const c = hsv(lon / (Math.PI * 2) + t * 0.1, 0.9, 1);
      return [bg[0] + (c[0] - bg[0]) * k, bg[1] + (c[1] - bg[1]) * k, bg[2] + (c[2] - bg[2]) * k];
    },
    function lights(lon, lat, z, u, v, t) {
      // 5 feux rouges qui s'allument un par un, puis s'éteignent : « départ ! » (puis éclat vert)
      const ph = ((t % DUR) + DUR) % DUR, on = Math.min(5, Math.floor(ph / 0.9) + 1), out = ph > 5.6;
      if (out && ph < 6.6) return hsv(0.33, 0.9, 1 - (ph - 5.6) * 0.7);
      for (let q = 0; q < 5; q++) {
        if (Math.hypot(u - (q - 2) * 0.36, v) < 0.14) return q < on && !out ? [255, 25, 20] : [60, 10, 10];
      }
      return Math.abs(v) < 0.2 && Math.abs(u) < 0.92 ? [30, 30, 34] : [8, 8, 12];
    }
  ];
  function renderLed(t) {
    if (!led) {
      led = document.createElement("canvas"); led.width = led.height = RES;
      ledG = led.getContext("2d"); img = ledG.createImageData(RES, RES);
    }
    const n = SHOWS.length, k = Math.floor(t / DUR), f = t - k * DUR;
    const A = SHOWS[k % n], B = SHOWS[(k + 1) % n];
    const mix = f > DUR - FADE ? (f - (DUR - FADE)) / FADE : 0;
    const spin = t * 0.45, d = img.data;
    let sr = 0, sg = 0, sb = 0, cnt = 0;
    for (let j = 0; j < RES; j++) {
      const v = (j + 0.5) / RES * 2 - 1;
      for (let i = 0; i < RES; i++) {
        const u = (i + 0.5) / RES * 2 - 1, r2 = u * u + v * v, o = (j * RES + i) * 4;
        if (r2 > 1) { d[o + 3] = 0; continue; }
        const z = Math.sqrt(1 - r2), lon = Math.atan2(u, z) + spin + 100 * Math.PI, lat = Math.asin(-v);
        let c = A(lon, lat, z, u, v, f);
        if (mix > 0) { const c2 = B(lon, lat, z, u, v, f - DUR); c = [c[0] + (c2[0] - c[0]) * mix, c[1] + (c2[1] - c[1]) * mix, c[2] + (c2[2] - c[2]) * mix]; }
        const sh = 0.45 + 0.55 * z;                                                    // bord de la boule plus sombre
        d[o] = clamp255(c[0] * sh); d[o + 1] = clamp255(c[1] * sh); d[o + 2] = clamp255(c[2] * sh); d[o + 3] = 255;
        sr += c[0]; sg += c[1]; sb += c[2]; cnt++;
      }
    }
    ledG.putImageData(img, 0, 0);
    avg = [sr / cnt, sg / cnt, sb / cnt];
  }
  function makeMask(r) {                                  // trame des diodes, reflet et bord, dessinés une fois
    const S = Math.ceil(r * 2), c = document.createElement("canvas"); c.width = c.height = S;
    const g = c.getContext("2d"), cell = S / RES;
    g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, 6.2832); g.clip();
    g.strokeStyle = "rgba(0,0,0,0.38)"; g.lineWidth = Math.max(1, cell * 0.28);
    g.beginPath();
    for (let q = 0; q <= RES; q++) { g.moveTo(q * cell, 0); g.lineTo(q * cell, S); g.moveTo(0, q * cell); g.lineTo(S, q * cell); }
    g.stroke();
    const hl = g.createRadialGradient(S * 0.36, S * 0.32, 0, S * 0.36, S * 0.32, S * 0.4);
    hl.addColorStop(0, "rgba(255,255,255,0.22)"); hl.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = hl; g.fillRect(0, 0, S, S);
    g.restore();
    g.strokeStyle = "#16121f"; g.lineWidth = Math.max(4, S * 0.012);
    g.beginPath(); g.arc(S / 2, S / 2, S / 2 - g.lineWidth / 2, 0, 6.2832); g.stroke();
    mask = { c, r };
  }
  function drawSphere(g, s, t) {
    if (Math.abs(t - lastT) > 0.03) { renderLed(t); lastT = t; }   // au plus ~33 fois par seconde (et une seule fois en écran partagé)
    if (!mask || mask.r !== s.r) makeMask(s.r);
    g.save();
    g.globalCompositeOperation = "source-over";
    g.imageSmoothingEnabled = false;
    g.drawImage(led, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    g.imageSmoothingEnabled = true;
    g.drawImage(mask.c, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    g.restore();
    if (weather === "night") {                           // de nuit, la Sphere éclaire tout le quartier de sa couleur
      const col = avg.map((v) => Math.round(v)).join(",");
      const halo = g.createRadialGradient(s.x, s.y, s.r * 0.95, s.x, s.y, s.r * 2.3);
      halo.addColorStop(0, "rgba(" + col + ",0.5)"); halo.addColorStop(1, "rgba(" + col + ",0)");
      g.fillStyle = halo; g.beginPath(); g.arc(s.x, s.y, s.r * 2.3, 0, 6.2832); g.fill();
    }
  }

  // À chaque image (après le voile de la nuit, en "lighter") : la Sphere animée, et de nuit la lueur des casinos
  C.drawEmissive = function (g, x0, y0, x1, y1) {
    if (!night) return;
    const t = performance.now() / 1000;
    if (weather === "night") {
      for (const L of night.glows) {
        if (L.x + L.r < x0 || L.x - L.r > x1 || L.y + L.r < y0 || L.y - L.r > y1) continue;
        const gr = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
        gr.addColorStop(0, "rgba(" + L.col + "," + L.a + ")"); gr.addColorStop(1, "rgba(" + L.col + ",0)");
        g.fillStyle = gr; g.fillRect(L.x - L.r, L.y - L.r, 2 * L.r, 2 * L.r);
      }
    }
    const s = night.sphere, m = s ? s.r * 2.3 : 0;
    if (s && !(s.x + m < x0 || s.x - m > x1 || s.y + m < y0 || s.y - m > y1)) drawSphere(g, s, t);
  };
})();
