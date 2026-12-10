"use strict";

/* =========================================================
   Circuit : Autódromo Hermanos Rodríguez (Ciudad Deportiva Magdalena Mixhuca, Mexico) — Grand Prix du Mexique
   4,304 km, 17 virages, sens horaire, à 2 240 m d'altitude : la plus longue ligne droite de départ du calendrier
   (~1,2 km jusqu'au virage 1), le triple gauche-droite 1-2-3, la ligne opposée vers les virages 4-5-6, les « esses »
   rapides 7 à 11, puis le secteur du stade (virages 12 à 16) qui traverse le Foro Sol et ses tribunes, et la sortie de
   l'ancienne Peraltada (virage 17) avant la ligne droite.
   Tracé réel : ligne centrale de la relation « Mexican Grand Prix » d'OpenStreetMap, ajustée en arcs de cercle puis
   optimisée (écart moyen ~3 m par rapport au tracé réel), à l'échelle réelle. Les épingles sont élargies à 18 m de
   rayon minimum (22 m au virage 5) pour la largeur de piste du jeu (en gardant les mêmes lignes d'entrée et de sortie).
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne d'arrivée réelle ; cap réel (nord en haut de l'écran). Voie des stands à droite, comme en vrai
   (entrée à l'intérieur du virage 17, sortie au milieu de la ligne droite).
   Altitude : air ~22 % moins dense (air: 0.78) -> moins d'appui dans les virages rapides, moins de traînée et des
   vitesses de pointe record dans la ligne droite, comme en vrai.
   Décor : données réelles d'OpenStreetMap (tribunes du Foro Sol, stade Alfredo Harp Helú, dôme du Palacio de los
   Deportes, vélodrome, terrains de la Ciudad Deportiva, pistes d'athlétisme, anciennes portions du circuit dont
   la Peraltada complète, Viaducto, métro, quartiers d'Iztacalco), voir js/circuits/mexico-data.js.
   ========================================================= */
CIRCUITS.mexico = {
  id: "mexico",
  name: "Hermanos Rodríguez (Mexico)",
  length: "4,30 km",
  heading: 8.15,
  segments: [
    ["A", "a1", 17572.55, -2.224], ["A", "a2", 482.97, 2.402], ["A", "a3", 88347.15, 0.221], ["A", "a4", 2000.34, 4.243],
    ["A", "a5", 164.65, 2.888], ["A", "a6", 36.33, 6.308], ["A", "a7", 18.11, 27.998], ["A", "T1", 18, 37.227],
    ["A", "a8", 18.51, 7.584], ["A", "a9", 26.45, 3.9], ["A", "a10", 33528.89, -0.09], ["A", "a11", 36.04, -4.213],
    ["A", "a12", 26.84, -9.927], ["A", "T2", 18.41, -41.46], ["A", "a13", 20.54, -10.876], ["A", "a14", 85.57, -4.352],
    ["A", "a15", 2095.54, 0.602], ["A", "a16", 121.77, 2.894], ["A", "a17", 31.19, 6.153], ["A", "a18", 18, 13.241],
    ["A", "T3", 18, 27.435], ["A", "a19", 19.24, 11.018], ["A", "a20", 40.07, 4.861], ["A", "a21", 78.3, 5.488],
    ["A", "a22", 499.43, 7.342], ["A", "a23", 173.2, 4.681], ["A", "a24", 2951.94, 0.424], ["A", "a25", 389.36, 9.624],
    ["A", "a26", 101893.02, -0.178], ["A", "a27", 3856.19, 1.488], ["A", "a28", 365.32, 2.486], ["A", "a29", 5479.65, -0.661],
    ["A", "a30", 80.23, -4.392], ["A", "a31", 30.87, -7.61], ["A", "a32", 21.67, -16.379], ["A", "T4", 21.48, -46.885],
    ["A", "a33", 44.12, -12.531], ["A", "a34", 78.17, -6.78], ["A", "a35", 16706.1, -0.065], ["A", "a36", 280.23, 2.862],
    ["A", "a37", 49.27, 4.477], ["A", "a38", 22.51, 16.915], ["A", "T5", 22.22, 77.486], ["A", "a39", 24.72, 9.476],
    ["A", "a40", 32.24, 2.488], ["A", "a41", 154.67, 1.537], ["A", "a42", 6609.61, -0.78], ["A", "a43", 263.71, 1.304],
    ["A", "a44", 66.83, 3.429], ["A", "a45", 28.52, 12.053], ["A", "T6", 18, 35.9], ["A", "a46", 19.31, 10.532],
    ["A", "a47", 78.69, 7.172], ["A", "a48", 35.48, 6.217], ["A", "a49", 18.21, 12.588], ["A", "a50", 18, 24.689],
    ["A", "a51", 18.63, 10.916], ["A", "a52", 58.43, 5.589], ["A", "a53", 262.37, 2.184], ["A", "a54", 24007.57, 0.656],
    ["A", "a55", 112.65, -2.619], ["A", "a56", 44.76, -7.04], ["A", "T7", 28.23, -39.578], ["A", "a57", 39.7, -8.875],
    ["A", "a58", 76.3, -6.12], ["A", "a59", 431.57, -1.859], ["A", "a60", 1606.22, 1.356], ["A", "T8", 85.11, 33.456],
    ["A", "a61", 133, 5.17], ["A", "a62", 1023.77, 0.336], ["A", "a63", 111.87, -8.195], ["A", "a64", 67.35, -11.91],
    ["A", "a65", 111.21, -11.411], ["A", "T9", 69.21, -14.902], ["A", "a66", 90.62, -12.646], ["A", "a67", 189.96, -3.77],
    ["A", "a68", 1535.91, -1.045], ["A", "a69", 75159.34, -0.055], ["A", "a70", 240.18, 4.294], ["A", "a71", 69.05, 6.223],
    ["A", "T10", 36.3, 27.625], ["A", "a72", 42.63, 23.787], ["A", "a73", 75.18, 5.982], ["A", "a74", 467.41, 0.735],
    ["A", "a75", 1188.71, -1.157], ["A", "a76", 141.6, -3.844], ["A", "T11", 65.03, -40.659], ["A", "a77", 146.76, -2.538],
    ["A", "a78", 2372.28, 2.512], ["A", "a79", 214.34, -20.182], ["A", "a80", 644.48, -1.956], ["A", "a81", 272634.39, 0.068],
    ["A", "a82", 76.7, 2.615], ["A", "a83", 18, 3.65], ["A", "a84", 18, 27.307], ["A", "T12", 19.31, 33.23],
    ["A", "a85", 34.23, 10.294], ["A", "a86", 5367.16, 0.932], ["A", "a87", 250.38, -8.273], ["A", "a88", 3031.95, -0.416],
    ["A", "a89", 125.58, -1.825], ["A", "a90", 40.07, -2.859], ["A", "a91", 21.1, -10.861], ["A", "a92", 18.05, -48.113],
    ["A", "T13", 18.33, -51.756], ["A", "a93", 28.69, -7.988], ["A", "a94", 42.76, -8.039], ["A", "a95", 243.27, -2.355],
    ["A", "a96", 113.98, 3.016], ["A", "a97", 37.23, 9.235], ["A", "a98", 22.8, 30.159], ["A", "T14", 24.99, 31.755],
    ["A", "a99", 36.37, 9.452], ["A", "a100", 239.06, 1.438], ["A", "a101", 185.16, -1.857], ["A", "T15", 47.69, -16.821],
    ["A", "a102", 86.16, -3.99], ["A", "a103", 4503.3, 0.585], ["A", "a104", 124.93, 4.586], ["A", "a105", 50.47, 4.541],
    ["A", "a106", 29.46, 7.779], ["A", "T16", 18, 38.792], ["A", "a107", 18.78, 22.42], ["A", "a108", 24.77, 8.906],
    ["A", "a109", 49.91, 4.592], ["A", "a110", 81.74, 11.216], ["A", "a111", 162.94, 18.11], ["A", "a112", 102.89, 4.455],
    ["A", "a113", 281.06, 3.669], ["A", "T17", 73.9, 15.507], ["A", "a114", 137.48, 7.502], ["A", "a115", 71.28, 14.59],
    ["A", "a116", 112.33, 9.181], ["A", "a117", 313.03, 5.857], ["A", "a118", 3381.26, -0.983]
  ],

  // fin des secteurs (fraction de la longueur du tour) : après le virage 4, puis entre les esses et le stade
  sectors: [0.42, 0.74],
  // 3 zones DRS réelles : ligne droite des stands (virage 17 -> virage 1), ligne opposée (virage 3 -> virage 4)
  // et la ligne droite vers le stade (virage 11 -> virage 12)
  drsStraights: ["a1", "a2", "a3", "a4", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a78", "a79", "a80", "a81", "a116", "a117", "a118"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64",
    "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "a76", "a77", "a78", "a79", "a80",
    "a81", "a82", "a83", "a84", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92", "a93", "a94", "a95", "a96",
    "a97", "a98", "a99", "a100", "a101", "a102", "a103", "a104", "a105", "a106", "a107", "a108", "a109", "a110", "a111", "a112",
    "a113", "a114", "a115", "a116", "a117", "a118"
  ],
  straightNames: {},
  // les vraies tribunes d'OpenStreetMap sont dessinées par le décor ; tribunes de course en plus le long de la
  // ligne droite (côté opposé aux stands, de 83 à 840 m après la ligne) et aux virages 1 et 3
  // (positions vérifiées : aucune ne mord sur un autre tronçon de piste, comme dans le stade qui se replie)
  stands: { straights: [[300, 220], [1700, 220]], corners: ["T1", "T3"] },
  // voie des stands (px par rapport à la ligne d'arrivée), à droite de la piste comme en vrai
  pit: { s0: -860, s1: 2040, bay0: -250, bayGap: 56, building: -400, side: 1, fit: true },
  halfWidth: 42,                 // piste élargie pour le jeu (~23 m)
  runoff: 0.8,                   // dégagements en herbe et en asphalte, assez serrés dans le stade
  chunkReach: 500,               // le décor (stades, quartiers, Viaducto) est dessiné plus loin autour de la piste
  air: 0.78,                     // 2 240 m d'altitude : air moins dense

  // fin de la saison des pluies sur le haut plateau : pelouses vertes, terre ocre, murs blancs
  theme: {
    ground: "#6c8a48", bg: "#678344", gravel: "#cdb994", wall: "#d8dadd", pitBuilding: "#eceef0",
    trees: ["#35602c", "#3f6d33", "#4a7a3a"], treeDensity: 0,
    dustGround: "150,140,100"
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (MEXICO_DATA), placées par rapport à la ligne d'arrivée.
   ========================================================= */
(function () {
  const ROOFS = ["#d9d4c8", "#c9c2b4", "#b8b1a3", "#e4ddd0", "#b4573e", "#c7745a", "#9fa6ad", "#d8c7a4"];
  const SEATS = ["#2f9e5b", "#e5e5e5", "#c0392b", "#2c6fb7", "#f0b429"];
  DecorKit.attach(CIRCUITS.mexico, 2010, (k) => {
    const D = typeof MEXICO_DATA !== "undefined" ? MEXICO_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    // la piste du jeu est plus large qu'en vrai : on écarte ce qui mordrait sur la piste, ses dégagements
    // ou le bâtiment des stands
    const offTrack = (x, y) => {
      const l = k.near(x, y);
      if (l.i < 0) return true;
      if (l.dist < track.e3[l.i] + 6) return false;
      if (track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 110) return false;
      return true;
    };
    const ok = (pts) => pts.every(([x, y]) => k.reachable(x, y, 3) && offTrack(x, y));
    // un bâtiment qui mord un peu sur la piste (plus large qu'en vrai) est repoussé vers l'extérieur
    const fit = (pts) => {
      if (!pts.every(([x, y]) => k.reachable(x, y, 3))) return null;
      let need = 0, nx = 0, ny = 0;
      for (const [x, y] of pts) {
        const l = k.near(x, y);
        if (l.i < 0) continue;
        const sg = l.d >= 0 ? 1 : -1;
        const m = track.e3[l.i] + (track.pitIdx[l.i] && sg === PIT_SIDE ? 110 : 8);
        if (m - l.dist > need) { need = m - l.dist; nx = track.nx[l.i] * sg; ny = track.ny[l.i] * sg; }
      }
      if (need <= 0) return pts;
      if (need > 70) return null;
      const out = pts.map(([x, y]) => [x + nx * (need + 4), y + ny * (need + 4)]);
      return ok(out) ? out : null;
    };
    const lineBlock = (run, r) => { for (let q = 0; q + 1 < run.length; q++) { const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / r); for (let s = 0; s <= n; s++) k.claim(ax + (bx - ax) * s / n, ay + (by - ay) * s / n, r); } };
    if (!D) return;

    // ---- 1) Sol : quartiers, pelouses et parcs de la Ciudad Deportiva, bois, eau ----
    for (let q = 0; q < 260; q++) {                                   // nuances de la pelouse (taches sèches et plus vertes)
      const x = rnd() * track.W, y = rnd() * track.H, R = 80 + rnd() * 220;
      if (!k.reachable(x, y, R)) continue;
      k.poly(rnd() < 0.55 ? "lawnDark" : "lawnDry", k.blob(x, y, R, 16, 0.35, 0.6 + rnd() * 0.4));
    }
    for (const r of D.urban) { const pts = W(r); if (near(pts)) k.poly("urban", pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts)) continue; k.poly("lawn", pts); addPath(green, pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts)) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.wood) { const pts = W(r); if (!near(pts)) continue; k.poly("woodFloor", pts); addPath(green, pts); }
    for (const r of D.plaza) { const pts = W(r); if (near(pts) && ok(pts)) { k.poly("plaza", pts); addPath(blocked, pts); } }
    for (const r of D.water) { const pts = W(r); if (!near(pts) || !ok(pts)) continue; k.poly("pondEdge", pts); k.poly("pond", pts); addPath(blocked, pts); }

    // ---- 2) Stades, terrains et pistes d'athlétisme ----
    for (const r of D.stadium) { const pts = W(r); if (!near(pts)) continue; k.poly("field", pts); }
    for (const r of D.pitch) { const pts = W(r); if (!ok(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
    for (const r of D.track) { const pts = W(r); if (!ok(pts)) continue; k.poly("tartan", pts); k.poly("tartanLine", pts); addPath(blocked, pts); }
    for (const r of D.pool) { const pts = W(r); if (!ok(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }

    // ---- 3) Anciennes portions du circuit (la Peraltada complète, l'ovale) : seulement à l'écart de la piste ----
    for (const rw of D.raceways) {
      let cur = [];
      const flush = () => { if (cur.length > 1) { k.line("oldBase", cur, 40); k.line("oldTrack", cur, 40); lineBlock(cur, 20); } cur = []; };
      for (const p of W(rw, 1)) { if (k.reachable(p[0], p[1], 20) && offTrack(p[0], p[1])) cur.push(p); else flush(); }
      flush();
    }

    // ---- 4) Routes (Viaducto, Río Churubusco, Calzada Ignacio Zaragoza), allées, métro ----
    for (const p of D.paths) for (const run of runs(W(p))) if (run.some((q) => offTrack(q[0], q[1]))) k.line("path", run, 14);
    for (const rl of D.rail) for (const run of runs(W(rl, 1))) { k.line(rl[0] ? "railDeck" : "railBed", run, 30); k.line("rail", run, 30); lineBlock(run, 12); }
    for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
      const w = rd[0];
      if (run.filter((p) => offTrack(p[0], p[1])).length < 2) continue;
      const kind = w >= 20 ? "motorway" : w >= 14 ? "roadL" : w >= 9 ? "roadM" : w >= 6 ? "roadS" : "roadXS";
      k.line(kind, run, 60);
      if (w >= 14) k.line("laneLine", run, 60);
      lineBlock(run, Math.max(8, w * PX_PER_M * 0.55));
    }
    for (const r of D.parking) {
      const pts = W(r); if (!ok(pts)) continue;
      k.poly("lot", pts); k.poly("lotLines", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let q = 0; q < Rr * 0.5; q++) {
        const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
        if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.3, 9, 4.5));
      }
    }

    // ---- 5) Bâtiments : maisons et immeubles d'Iztacalco (toits plats, réservoirs d'eau), grands bâtiments ----
    for (const r of D.building) {
      const lv = r[0], pts = fit(W(r, 1)); if (!pts) continue;
      const off = Math.min(20, 3 + lv * 2);
      k.poly("bSh", k.shift(pts, off * 0.75, off));
      k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts);
      k.poly("bEdge", pts);
      // réservoir d'eau noir sur le toit (typique de Mexico)
      if (rnd() < 0.35) { const c = k.center(pts); k.circle("tinaco", c[0] + (rnd() - 0.5) * 6, c[1] + (rnd() - 0.5) * 6, 2.6); }
      addPath(blocked, pts);
    }
    for (const r of D.big) { const pts = fit(W(r)); if (!pts) continue; k.poly("bShBig", k.shift(pts, 10, 12)); k.poly("bigRoof", pts); k.poly("bigRibs", k.scale(pts, 0.9)); k.poly("bEdge", pts); addPath(blocked, pts); }
    // dômes : Palacio de los Deportes (cuivre, Félix Candela) et vélodrome
    for (const r of D.dome) {
      const pts = W(r); if (!near(pts) || !ok(pts)) continue;
      k.poly("bShBig", k.shift(pts, 14, 16));
      k.poly("dome", pts);
      const c = k.center(pts);
      for (const f of [0.75, 0.5, 0.25]) k.poly("domeRing", k.scale(pts, f));
      for (const p of pts.filter((_, q) => q % 2 === 0)) k.line("domeRib", [c, p], 6);
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    }
    // tribunes réelles (Foro Sol, ligne droite, stade de baseball) : dessinées SOUS la piste, qui passe par-dessus
    // là où elle traverse les gradins (comme dans le stade)
    for (const r of D.stands) {
      const pts = W(r); if (!near(pts)) continue;
      k.poly("bShBig", k.shift(pts, 8, 10));
      k.poly("standBase", pts);
      k.poly("seat" + Math.floor(rnd() * SEATS.length), k.scale(pts, 0.9));
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 6) Arbres : alignements des avenues, et la Ciudad Deportiva très arborée (eucalyptus, jacarandas) ----
    const tree = (x, y, r) => {
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle(rnd() < 0.06 ? "jacaranda" : "tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      k.claim(x, y, r * 0.8);
    };
    const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || (l.dist > track.e3[l.i] + 14 && !(track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 140)); };
    for (const tr of D.treerow) for (const run of runs(W(tr))) {
      for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 24));
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 7)) tree(x, y, 9 + rnd() * 4); }
      }
    }
    const STEP = 20;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const inGreen = hit.isPointInPath(green, x, y);
        if (rnd() > (inGreen ? 0.3 : 0.05) || !k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (!inGreen && !k.free(x, y, 30)) continue;
        const r = 7 + rnd() * 8;
        if (!k.clear(x, y, r * 0.8)) continue;
        tree(x, y, r);
      }
    }
    k.boards(12, 4);
  }, [
    { n: "lawnDark", fill: "rgba(30,60,20,0.12)" },
    { n: "lawnDry", fill: "rgba(200,180,110,0.12)" },
    { n: "urban", fill: "rgba(175,170,160,0.45)" },
    { n: "lawn", fill: "rgba(120,165,70,0.4)" },
    { n: "park", fill: "#5e9442" },
    { n: "woodFloor", fill: "#4a7036" },
    { n: "plaza", fill: "#c8c2b6" },
    { n: "pondEdge", stroke: "#cfc8b4", w: 5 },
    { n: "pond", fill: "#4a8fa8" },
    { n: "field", fill: "#4f9a3c" },
    { n: "pitch", fill: "#55a03f" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "tartan", fill: "#b5523b" },
    { n: "tartanLine", stroke: "rgba(255,255,255,0.6)", w: 2 },
    { n: "poolEdge", stroke: "#eeeae0", w: 5 },
    { n: "pool", fill: "#3fb4d8" },
    { n: "oldBase", stroke: "#55585d", w: 46 },
    { n: "oldTrack", stroke: "#63676d", w: 40 },
    { n: "path", stroke: "#cfc6b2", w: 7 },
    { n: "railDeck", stroke: "#b9bcc0", w: 30 },
    { n: "railBed", stroke: "#8b8478", w: 22 },
    { n: "rail", stroke: "#5b554d", w: 10, dash: [3, 5], cap: "butt" },
    { n: "roadXS", stroke: "#75777b", w: 16 },
    { n: "roadS", stroke: "#6b6e73", w: 24 },
    { n: "roadM", stroke: "#626569", w: 36 },
    { n: "roadL", stroke: "#5a5d62", w: 52 },
    { n: "motorway", stroke: "#54575c", w: 76 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "lot", fill: "#7c7e82" },
    { n: "lotLines", stroke: "rgba(255,255,255,0.3)", w: 1.5 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.26)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "tinaco", fill: "#26282b" },
    { n: "bigRoof", fill: "#e4e6e8" },
    { n: "bigRibs", stroke: "rgba(120,130,140,0.3)", w: 2 },
    { n: "dome", fill: "#b06a3a" },
    { n: "domeRing", stroke: "rgba(60,30,10,0.35)", w: 2 },
    { n: "domeRib", stroke: "rgba(255,220,180,0.25)", w: 2 },
    { n: "standBase", fill: "#9a9790" },
    ...SEATS.map((c, q) => ({ n: "seat" + q, fill: c })),
    { n: "bEdge", stroke: "rgba(40,30,25,0.5)", w: 1 },
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#35602c", "#3f6d33", "#4a7a3a"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "jacaranda", fill: "#8a6bbf" },
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#006847", "#f2f2f2", "#ce1126", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
