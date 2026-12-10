"use strict";

/* =========================================================
   Circuit : Autodromo Nazionale di Monza (Italie) — Grand Prix d'Italie, « le temple de la vitesse »
   5,793 km, 11 virages, sens horaire, dans le parc royal de Monza : longues lignes droites, chicanes,
   Curva Grande, Lesmo, Ascari et la Curva Alboreto (ex-Parabolica).
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap, ajustée en droites et arcs de cercle
   (écart moyen ~2,5 m par rapport au tracé réel), à l'échelle réelle. Les chicanes (Prima Variante, Roggia)
   sont élargies à 26 m de rayon minimum pour la largeur de piste du jeu.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne d'arrivée sur le Rettifilo ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (bois du parc, pelouses, golf, parkings, bâtiments, routes et allées,
   ancien anneau de vitesse avec ses virages relevés et ses ponts au-dessus de la piste),
   voir js/circuits/monza-data.js.
   ========================================================= */
CIRCUITS.monza = {
  id: "monza",
  name: "Monza",
  length: "5,79 km",
  heading: 276.07,
  segments: [
    ["A", "a1", 4035.2, 1.02], ["A", "a2", 816.5, -2.95], ["S", "pit", 493.32], ["A", "a3", 26.0, 92.85],
    ["A", "Prima Variante", 26.0, -112.54], ["S", "s2", 17.63], ["A", "a4", 1538.5, 2.31], ["A", "a5", 291.4, 18.49],
    ["A", "a6", 6295.8, -0.98], ["A", "Curva Grande", 289.8, 49.82], ["A", "a7", 405.1, 14.99], ["A", "a8", 326.0, 5.98],
    ["A", "a9", 573.1, 11.20], ["A", "a10", 15853.1, -0.80], ["A", "a11", 938.1, 2.57], ["A", "a12", 3148.5, -1.38],
    ["A", "a13", 84.0, -6.82], ["A", "a14", 26.0, -58.39], ["S", "s3", 1.17], ["A", "a15", 237.6, -2.41],
    ["S", "s4", 4.54], ["A", "Roggia", 26.0, 59.71], ["S", "s5", 38.69], ["A", "a16", 308.1, -7.81],
    ["A", "a17", 7272.5, 1.61], ["A", "a18", 105.9, 11.90], ["A", "a19", 68.4, 35.20], ["A", "Lesmo 1", 76.4, 50.97],
    ["A", "a20", 313.3, 5.12], ["A", "a21", 8285.4, -1.37], ["A", "a22", 145.3, 6.31], ["A", "a23", 47.3, 16.96],
    ["A", "Lesmo 2", 33.8, 30.52], ["A", "a24", 71.4, 11.23], ["A", "serr1", 1968.8, 2.27], ["A", "serr2", 11826.0, -1.21],
    ["A", "serr3", 530.3, -10.80], ["A", "serr4", 29576.1, -1.15], ["A", "a25", 99.8, -6.89], ["A", "a26", 38.3, -20.96],
    ["A", "a27", 32.4, -17.66], ["A", "a28", 86.8, -9.24], ["A", "a29", 763.1, 1.80], ["A", "a30", 116.9, 27.44],
    ["A", "a31", 98.3, 25.64], ["A", "a32", 284.3, 3.63], ["A", "a33", 109.1, -6.30], ["A", "Ascari", 44.0, -31.22],
    ["A", "a34", 124.8, -7.34], ["A", "a46", 26822.2, -2.00], ["A", "a35", 179.3, 5.75], ["A", "a36", 68.5, 23.40],
    ["A", "a37", 87.3, 19.69], ["A", "Alboreto", 82.8, 52.60], ["A", "a38", 155.2, 23.63], ["A", "a39", 164.6, 18.10],
    ["A", "a40", 237.5, 24.12], ["A", "a41", 474.3, 7.97], ["A", "a42", 1258.3, -2.46], ["A", "a43", 1993.9, 3.85],
    ["A", "a44", 457.9, 3.50], ["A", "a45", 36202.6, 0.53]
  ],

  // fin des secteurs (fraction de la longueur du tour) : après la Curva Grande, après Ascari
  sectors: [0.256, 0.686],
  // zones DRS réelles : ligne droite des stands (depuis la sortie de l'Alboreto) et ligne droite du Serraglio (Lesmo 2 -> Ascari)
  drsStraights: ["a1", "a2", "pit", "a42", "a43", "a44", "a45", "serr1", "serr2", "serr3", "serr4"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "serr1", "serr2", "serr3", "serr4", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a46", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Rettifilo" },
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90], [300, 90]], corners: ["Prima Variante", "Roggia", "Ascari", "Alboreto"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 56, building: -520 },
  halfWidth: 44,                 // piste un peu plus étroite que la valeur par défaut
  runoff: 0.75,                  // dégagements en gravier et en asphalte
  chunkReach: 420,               // le décor (bois du parc, golf, anneau) est dessiné plus loin autour de la piste

  // parc de Monza en septembre : pelouses vertes, grands arbres, gravier clair
  theme: {
    ground: "#5a8d3c", bg: "#548536", gravel: "#d4c9a6", pitBuilding: "#e6e8eb",
    trees: ["#2f5a26", "#386830", "#447536"], treeDensity: 0
  }
};

/* =========================================================
   Les ponts de l'ancien anneau de vitesse (la « Sopraelevata » passe au-dessus de la piste du Grand Prix) :
   dessinés à chaque image par-dessus les voitures, qui passent toutes dessous.
   ========================================================= */
(function () {
  const C = CIRCUITS.monza;
  let cache = null;
  C.isUnder = () => true;
  function build() {
    const D = typeof MONZA_DATA !== "undefined" ? MONZA_DATA : null;
    const out = { track, decks: [] };
    if (!D || !track) return out;
    const N = track.N, X = track.x, Y = track.y, E3 = track.e3;
    const x0 = X[0], y0 = Y[0];
    const near = (x, y) => { let b = 1e18, bi = 0; for (let i = 0; i < N; i += 2) { const d = (X[i] - x) ** 2 + (Y[i] - y) ** 2; if (d < b) { b = d; bi = i; } } return [Math.sqrt(b), bi]; };
    // les ponts relevés dans OSM (bridge=yes) qui enjambent la piste, allongés pour couvrir toute la largeur
    // de la piste du jeu (plus large qu'en vrai) et ses dégagements
    for (const o of D.oval) {
      if (!o[0]) continue;
      const P = [];
      for (let q = 2; q + 1 < o.length; q += 2) P.push([x0 + o[q] * PX_PER_M, y0 + o[q + 1] * PX_PER_M]);
      if (P.length < 2) continue;
      let dm = 1e9, im = 0;
      for (const [x, y] of P) { const [d, i] = near(x, y); if (d < dm) { dm = d; im = i; } }
      if (dm > E3[im] + 40) continue;                              // ne passe pas au-dessus de la piste du Grand Prix
      let L = 0; for (let q = 1; q < P.length; q++) L += Math.hypot(P[q][0] - P[q - 1][0], P[q][1] - P[q - 1][1]);
      const ext = Math.max(30, (2 * E3[im] + 60 - L) / 2);
      const grow = (p, q) => { const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * ext, p[1] + dy / l * ext]; };
      const pts = [grow(P[0], P[1]), ...P, grow(P[P.length - 1], P[P.length - 2])];
      const path = new Path2D(); pts.forEach(([x, y], q) => (q ? path.lineTo(x, y) : path.moveTo(x, y)));
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      out.decks.push({ path, box: [Math.min(...xs) - 80, Math.min(...ys) - 80, Math.max(...xs) + 80, Math.max(...ys) + 80] });
    }
    return out;
  }
  C.drawOverlay = function (g, vx0, vy0, vx1, vy1) {
    if (!track) return;
    if (!cache || cache.track !== track) cache = build();
    for (const d of cache.decks) {
      const b = d.box;
      if (b[2] < vx0 || b[0] > vx1 || b[3] < vy0 || b[1] > vy1) continue;
      g.save();
      g.lineJoin = "round"; g.lineCap = "butt";
      g.save(); g.translate(9, 12);                                    // ombre portée sur la piste
      g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 66; g.stroke(d.path);
      g.restore();
      g.strokeStyle = "#7c7a74"; g.lineWidth = 64; g.stroke(d.path);   // tablier en béton et parapets
      g.strokeStyle = "#aeaaa0"; g.lineWidth = 54; g.stroke(d.path);
      g.strokeStyle = "rgba(60,55,45,0.18)"; g.lineWidth = 54; g.setLineDash([2, 22]); g.stroke(d.path);   // joints des dalles
      g.setLineDash([]);
      g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 18; g.stroke(d.path);
      g.restore();
    }
  };
})();

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (MONZA_DATA), placées par rapport au départ de la piste :
   bois et pelouses du parc royal, golf, allées, parkings, bâtiments du paddock, ancien anneau de vitesse.
   ========================================================= */
(function () {
  const ROOFS = ["#b5583c", "#c46a4c", "#9c4a35", "#8d939a", "#d6d1c6"];
  const TREES = ["#2c5524", "#36642c", "#427234"];
  // fond lointain (zones que le jeu ne pré-dessine pas, loin de la piste) : bois du parc (motif de cimes),
  // golf, ancien anneau de vitesse en entier
  let far = null;
  const pats = new WeakMap();
  function canopy(g) {                                          // motif de cimes d'arbres qui se répète sans couture
    let p = pats.get(g);
    if (p) return p;
    const S = 256, c = document.createElement("canvas"); c.width = c.height = S;
    const t = c.getContext("2d");
    let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    t.fillStyle = "#3a6a2c"; t.fillRect(0, 0, S, S);
    const trees = []; for (let q = 0; q < 230; q++) trees.push([r() * S, r() * S, 9 + r() * 9, Math.floor(r() * 3), r() < 0.5]);
    const wrap = (fn) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) fn(dx, dy); };
    for (const [x, y, rr] of trees) wrap((dx, dy) => { t.fillStyle = "rgba(0,0,0,0.26)"; t.beginPath(); t.arc(x + dx + rr * 0.5, y + dy + rr * 0.6, rr, 0, 6.2832); t.fill(); });
    for (const [x, y, rr, col, hi] of trees) wrap((dx, dy) => {
      t.fillStyle = TREES[col]; t.beginPath(); t.arc(x + dx, y + dy, rr, 0, 6.2832); t.fill();
      if (hi) { t.fillStyle = "rgba(255,255,255,0.07)"; t.beginPath(); t.arc(x + dx - rr * 0.3, y + dy - rr * 0.3, rr * 0.45, 0, 6.2832); t.fill(); }
    });
    p = g.createPattern(c, "repeat"); pats.set(g, p);
    return p;
  }
  CIRCUITS.monza.worldBase = (g) => {
    if (!far) return;
    g.fillStyle = "rgba(110,170,70,0.30)"; g.fill(far.lawn);
    g.fillStyle = "#78b24c"; g.fill(far.fairway);
    g.fillStyle = "#94d065"; g.fill(far.green);
    g.fillStyle = "#e8dcaa"; g.fill(far.bunker);
    g.lineJoin = "round"; g.lineCap = "round";
    g.fillStyle = canopy(g); g.fill(far.wood);
    g.fillStyle = patternFor(g, "grass"); g.fill(far.clear);                 // clairières
    g.strokeStyle = "#cdbf98"; g.lineWidth = 9; g.stroke(far.paths);
    g.strokeStyle = "#6f6c66"; g.lineWidth = 62; g.stroke(far.bank);         // l'anneau traverse les bois
    g.strokeStyle = "#a9a59b"; g.lineWidth = 52; g.stroke(far.bank);
    g.strokeStyle = "#75777b"; g.lineWidth = 30; g.stroke(far.old);
  };
  DecorKit.attach(CIRCUITS.monza, 1922, (k) => {
    const D = typeof MONZA_DATA !== "undefined" ? MONZA_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const wood = new Path2D(), clearP = new Path2D(), blocked = new Path2D(), golf = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const inside = (pts) => pts.every(([x, y]) => k.reachable(x, y, 3));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    const toPath = (p, pts, closed) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); if (closed) p.closePath(); };
    far = { lawn: new Path2D(), fairway: new Path2D(), green: new Path2D(), bunker: new Path2D(), paths: new Path2D(), bank: new Path2D(), old: new Path2D(), wood: new Path2D(), clear: new Path2D() };
    if (D) {
      for (const r of D.lawn) toPath(far.lawn, W(r), true);
      for (const r of D.fairway) toPath(far.fairway, W(r), true);
      for (const r of D.green) toPath(far.green, W(r), true);
      for (const r of D.bunker) toPath(far.bunker, W(r), true);
      for (const r of D.wood) toPath(far.wood, W(r), true);
      for (const r of D.clearing || []) toPath(far.clear, W(r), true);
      for (const p of D.paths) toPath(far.paths, W(p), false);
      for (const o of D.oval) toPath(o[1] ? far.bank : far.old, W(o, 2), false);
    }
    const lineBlock = (run, r) => { for (let q = 0; q + 1 < run.length; q++) { const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / r); for (let s = 0; s <= n; s++) k.claim(ax + (bx - ax) * s / n, ay + (by - ay) * s / n, r); } };

    // ---- 1) Pelouses du parc : nuances de vert (tontes, zones plus sèches) ----
    for (let q = 0; q < 380; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 140 + rnd() * 320;
      if (!k.reachable(x, y, R * 1.3)) continue;
      const r = rnd();
      k.poly(r < 0.5 ? "mowDark" : r < 0.85 ? "mowLight" : "dryGrass", k.blob(x, y, R, 18, 0.35, 0.6 + rnd() * 0.4));
    }

    if (D) {
      // ---- 2) Sol : pelouses, champs, bois, golf, eau ----
      for (const r of D.lawn) k.poly("lawn", W(r));
      for (const r of D.farm) { const pts = W(r); if (!inside(pts)) continue; k.poly("field", pts); addPath(blocked, pts); }
      for (const r of D.wood) { const pts = W(r); k.poly("woodFloor", pts); addPath(wood, pts); }
      for (const r of D.clearing || []) { const pts = W(r); k.poly("clearing", pts); addPath(clearP, pts); }   // clairières dans les bois
      for (const r of D.fairway) { const pts = W(r); k.poly("fairway", pts); k.poly("fairwayEdge", pts); addPath(golf, pts); }
      for (const r of D.green) { const pts = W(r); k.poly("green", pts); addPath(golf, pts); }
      for (const r of D.bunker) { const pts = W(r); k.poly("bunker", pts); addPath(golf, pts); }
      for (const r of D.pitch) { const pts = W(r); if (!inside(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
      for (const r of D.water) { const pts = W(r); k.poly("pondEdge", pts); k.poly("pond", pts); addPath(blocked, pts); }
      for (const rv of D.river) for (const run of runs(W(rv, 1))) { k.line(rv[0] >= 10 ? "river" : "brook", run, 40); lineBlock(run, 20); }

      // ---- 3) Allées du parc, routes ----
      for (const p of D.paths) k.line("path", W(p), 20);            // (le fond lointain les prolonge à l'identique)
      for (const rd of D.roads) for (const run of runs(W(rd, 1))) { k.line(rd[0] >= 11 ? "roadM" : "roadS", run, 40); lineBlock(run, rd[0] >= 11 ? 26 : 16); }

      // ---- 4) Ancien anneau de vitesse (1955) : virages relevés en béton, ligne droite et circuit Junior ----
      for (const o of D.oval) { const run = W(o, 2);
        if (o[1]) { k.line("bankBase", run, 60); k.line("bank", run, 60); k.line("bankSeams", run, 60); k.line("bankLip", run, 60); }
        else { k.line("oldBase", run, 40); k.line("oldTrack", run, 40); }
        lineBlock(run, o[1] ? 36 : 24);
      }

      // ---- 5) Parkings (avec voitures garées) et bâtiments ----
      for (const r of D.parking) {
        const pts = W(r); if (!inside(pts)) continue;
        k.poly("lot", pts); addPath(blocked, pts);
        const pp = new Path2D(); addPath(pp, pts);
        const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        for (let q = 0; q < Rr * 0.7; q++) {
          const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
          if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 1.62, 9, 4.5));
        }
      }
      for (const r of D.building) { const pts = W(r); if (!inside(pts)) continue; k.poly("bSh", k.shift(pts, 4, 5)); k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts); k.poly("bEdge", pts); addPath(blocked, pts); }
      for (const r of D.big) { const pts = W(r); if (!inside(pts)) continue; k.poly("bShBig", k.shift(pts, 9, 11)); k.poly("bigRoof", pts); k.poly("bEdge", pts); addPath(blocked, pts); }
    }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y) || hit.isPointInPath(golf, x, y);

    // ---- 6) Arbres : bois réels très denses, grands arbres le long de la piste, arbres isolés dans les pelouses ----
    const tree = (x, y, r) => {
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      k.claim(x, y, r * 0.8);
    };
    const STEP = 17;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const inWood = hit.isPointInPath(wood, x, y) && !hit.isPointInPath(clearP, x, y);
        let p = inWood ? 1 : 0.035;
        if (!inWood) { const l = k.near(x, y); if (l.i >= 0 && l.dist < track.e3[l.i] + 130) p = 0.2; }   // rideau d'arbres derrière les rails
        if (rnd() > p) continue;
        if (isBlocked(x, y)) continue;
        if (inWood) { const l = k.near(x, y); if (!k.inWorld(x, y, 10) || l.i < 0 || l.dist < track.e3[l.i] + 18 || (track.pitIdx[l.i] && l.d > 0 && l.dist < track.e3[l.i] + 150)) continue; }
        else if (!k.free(x, y, 24)) continue;
        const r = 9 + rnd() * 9;
        if (!k.clear(x, y, r * 0.8)) continue;
        tree(x, y, r);
      }
    }
    if (D) for (const tr of D.treerow) for (const run of runs(W(tr))) {          // rangées d'arbres (allées)
      for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 30);
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (k.free(x, y, 18) && k.clear(x, y, 8)) tree(x, y, 10 + rnd() * 4); }
      }
    }
    k.boards(12, 4);
  }, [
    { n: "mowDark", fill: "rgba(20,45,10,0.10)" },
    { n: "mowLight", fill: "rgba(230,255,190,0.06)" },
    { n: "dryGrass", fill: "rgba(190,180,100,0.12)" },
    { n: "lawn", fill: "rgba(110,170,70,0.30)" },
    { n: "field", fill: "#b9a960" },
    { n: "woodFloor", fill: "#3a6a2c" },
    { n: "clearing", fill: "#5a8d3c" },
    { n: "fairway", fill: "#78b24c" },
    { n: "fairwayEdge", stroke: "rgba(40,80,20,0.25)", w: 3 },
    { n: "green", fill: "#94d065" },
    { n: "bunker", fill: "#e8dcaa" },
    { n: "pitch", fill: "#5f9e40" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "pondEdge", stroke: "#b9ad84", w: 6 },
    { n: "pond", fill: "#3f7f98" },
    { n: "river", stroke: "#3c7891", w: 60 },
    { n: "brook", stroke: "#3c7891", w: 16 },
    { n: "path", stroke: "#cdbf98", w: 9 },
    { n: "roadS", stroke: "#6b6e73", w: 22 },
    { n: "roadM", stroke: "#5e6267", w: 36 },
    { n: "bankBase", stroke: "#6f6c66", w: 62 },
    { n: "bank", stroke: "#a9a59b", w: 52 },
    { n: "bankSeams", stroke: "rgba(60,55,45,0.2)", w: 52, dash: [2, 24], cap: "butt" },
    { n: "bankLip", stroke: "rgba(90,120,60,0.35)", w: 8 },
    { n: "oldBase", stroke: "#5f6166", w: 36 },
    { n: "oldTrack", stroke: "#75777b", w: 30 },
    { n: "lot", fill: "#7a7c80" },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "bigRoof", fill: "#dfe0e2" },
    { n: "bEdge", stroke: "rgba(40,30,25,0.5)", w: 1 },
    { n: "treeSh", fill: "rgba(0,0,0,0.26)" },
    ...["#2c5524", "#36642c", "#427234"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#2c8a3c", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
