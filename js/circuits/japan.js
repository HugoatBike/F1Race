"use strict";

/* =========================================================
   Circuit : Suzuka (Mie, Japon) — Grand Prix du Japon
   5,807 km, 18 virages, le seul circuit de F1 en forme de 8 : la West Straight passe sur un pont
   au-dessus de la portion entre Degner 2 et l'épingle.
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap (numéros officiels des virages compris),
   ajustée en droites et arcs de cercle (écart moyen ~4 m par rapport au tracé réel), à l'échelle réelle.
   L'épingle et deux virages des S sont élargis à 25 m de rayon minimum pour la largeur de piste du jeu.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : milieu de la voie des stands ; cap réel (nord en haut de l'écran).
   Le croisement : les voitures restent sur leur branche (locate avec indice), pas de collision ni d'aspiration
   entre le pont et le dessous, et le pont est dessiné par-dessus les voitures qui passent dessous.
   Décor : données réelles d'OpenStreetMap (forêts, étangs, grande roue, pistes de karting), voir japan-data.js.
   ========================================================= */
CIRCUITS.japan = {
  id: "japan",
  name: "Suzuka",
  length: "5,81 km",
  heading: 50.5,
  segments: [
    ["S", "pit", 456.00], ["A", "a1", 120.5, 22.83], ["A", "First Turn", 78.8, 27.65], ["A", "a2", 276.4, 12.44],
    ["A", "a3", 58.3, 108.07], ["A", "a4", 85.2, 17.48], ["A", "a5", 1474.6, -2.25], ["S", "s1", 80.00],
    ["A", "a6", 144.9, -11.07], ["A", "a7", 71.1, -40.29], ["A", "a8", 328.9, -4.53], ["A", "a9", 101.2, 16.98],
    ["A", "S Curves", 70.1, 49.01], ["A", "a10", 194.3, 9.44], ["A", "a11", 854.9, -3.08], ["A", "a12", 82.4, -69.53],
    ["A", "a13", 990.4, -2.20], ["A", "a14", 102.8, 20.07], ["A", "Gyaku", 89.1, 48.87], ["A", "a15", 69.4, 34.69],
    ["A", "a16", 230.1, 6.97], ["A", "a17", 685.5, -3.68], ["A", "Dunlop", 84.3, -77.44], ["A", "a18", 324.1, -13.44],
    ["A", "a19", 168.4, -17.70], ["A", "a20", 393.1, -5.54], ["A", "a21", 111.8, -17.43], ["A", "a22", 703.1, -3.75],
    ["A", "a23", 176.9, -18.78], ["S", "s2", 18.00], ["A", "a24", 293.2, -6.25], ["S", "s3", 96.00],
    ["A", "a25", 222.3, 5.67], ["A", "Degner 1", 37.0, 37.20], ["A", "a26", 292.9, 5.48], ["S", "s4", 92.00],
    ["A", "a27", 53.8, 12.78], ["A", "Degner 2", 26.1, 57.13], ["A", "a28", 65.5, 12.24], ["S", "s5", 256.00],
    ["A", "a29", 146.9, 12.48], ["A", "a30", 85.7, 17.39], ["A", "a31", 261.7, 7.44], ["S", "s6", 61.46],
    ["A", "Hairpin", 25.0, -175.98], ["S", "s7", 20.36], ["A", "a32", 1899.1, 3.50], ["A", "a33", 200.3, 10.87],
    ["A", "a34", 278.9, 5.34], ["A", "a35", 116.3, 10.84], ["A", "a36", 269.9, 3.40], ["A", "a37", 97.4, 14.12],
    ["A", "a38", 302.5, 9.09], ["A", "a39", 328.2, 23.04], ["S", "s8", 40.00], ["A", "a40", 255.6, 47.07],
    ["S", "s9", 122.00], ["A", "a41", 123.5, -10.20], ["A", "Spoon", 60.2, -45.66], ["A", "a42", 119.5, -16.30],
    ["A", "a43", 217.8, -14.20], ["A", "a44", 80.3, -15.70], ["A", "a45", 48.5, -28.35], ["A", "a46", 67.9, -47.27],
    ["A", "a47", 107.1, -21.41], ["A", "a48", 336.9, -10.88], ["S", "s10", 56.00], ["A", "a49", 807.7, -7.95],
    ["S", "s11", 44.00], ["A", "a50", 765.9, -8.08], ["A", "a51", 1493.1, -2.46], ["S", "s12", 430.00],
    ["A", "130R", 92.0, -33.64], ["A", "a52", 392.1, -12.27], ["A", "a53", 197.5, -6.96], ["S", "s13", 20.00],
    ["A", "a54", 281.9, -10.16], ["S", "s14", 92.00], ["A", "a55", 1024.2, 4.36], ["A", "a56", 191.0, 8.40],
    ["S", "s15", 3.55], ["A", "Casio", 25.0, 72.24], ["S", "s16", 5.31], ["A", "a57", 200.3, -4.01],
    ["S", "s17", 3.62], ["A", "a58", 25.0, -76.65], ["S", "s18", 25.57], ["A", "a59", 109.1, 44.11],
    ["A", "a60", 204.4, 17.38], ["A", "a61", 133.5, 9.44], ["A", "a62", 296.4, 9.28], ["A", "a63", 344.3, 10.32],
    ["S", "end", 226.00]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.33, 0.67],
  // zone DRS : la ligne droite des stands
  drsStraights: ["pit", "end"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48", "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Main Straight" },
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["First Turn", "S Curves", "Hairpin", "Spoon", "130R", "Casio"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },
  halfWidth: 40,                 // piste un peu plus étroite que la valeur par défaut (Suzuka est étroit)
  runoff: 0.6,                   // dégagements en gravier, plus courts que sur les circuits récents
  chunkReach: 420,               // le décor (forêts, rizières, parc) est dessiné plus loin autour de la piste
  // le pont : position le long du tour (fraction) de la branche du dessus et de celle du dessous
  bridge: { upper: 0.8202, lower: 0.4385 },

  // campagne de Mie : vert profond, forêts de pins et de feuillus (dans le décor ci-dessous)
  theme: {
    ground: "#3f7d38", bg: "#3a7533", gravel: "#c9bc93", pitBuilding: "#e6e8eb",
    trees: ["#24532a", "#2d6233", "#38703c"], treeDensity: 0
  }
};

/* =========================================================
   Le pont (dessiné à chaque image, par-dessus la piste du dessous et les voitures qui passent dessous)
   ========================================================= */
(function () {
  const C = CIRCUITS.japan;
  let cache = null;                                       // chemins du pont, recalculés si le circuit change
  const idx = (f) => Math.round(f * track.N) % track.N;
  // vrai point de croisement des deux branches (le plus proche des positions OSM du pont et du dessous)
  function crossing() {
    const iu0 = idx(C.bridge.upper), il0 = idx(C.bridge.lower), N = track.N;
    let best = [iu0, il0], bd = 1e18;
    for (let a = -90; a <= 90; a++) for (let b = -220; b <= 220; b += 1) {
      const iu = (iu0 + a + N) % N, il = (il0 + b + N) % N;
      const d = (track.x[iu] - track.x[il]) ** 2 + (track.y[iu] - track.y[il]) ** 2;
      if (d < bd) { bd = d; best = [iu, il]; }
    }
    const [iu, il] = best;
    const sinA = Math.max(0.3, Math.abs(track.tx[iu] * track.ty[il] - track.ty[iu] * track.tx[il]));   // angle de croisement
    return { iu, il, Hu: Math.ceil((track.e3[il] + 14) / (DS * sinA)) + 2, Hl: Math.ceil((track.e3[iu] + 24) / (DS * sinA)) + 2 };
  }
  C.isUnder = (c) => { if (!cache || cache.track !== track) cache = build(); return trackGap(c.ti, cache.x.il) < cache.x.Hl; };
  function build() {
    const x = crossing();
    const N = track.N, ic = x.iu, H = x.Hu;                 // le pont couvre toute la largeur de la piste du dessous
    const mid = new Path2D(), L = new Path2D(), R = new Path2D(), eL = new Path2D(), eR = new Path2D();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let m = -H; m <= H; m++) {
      const i = (ic + m + N) % N, X = track.x[i], Y = track.y[i], nx = track.nx[i], ny = track.ny[i];
      const P = (o) => [X + nx * o, Y + ny * o];
      const add = (p, q) => (m === -H ? p.moveTo(q[0], q[1]) : p.lineTo(q[0], q[1]));
      add(mid, [X, Y]); add(L, P(track.e3[i] + 3)); add(R, P(-track.e3[i] - 3));   // parapets à la place des rails
      add(eL, P(TRACK_HALF_W - 2)); add(eR, P(-TRACK_HALF_W + 2));
      x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
    }
    const pad = track.e3[ic] + 40;
    return { track, x, deck: 2 * (track.e3[ic] + 7), mid, L, R, eL, eR, box: [x0 - pad, y0 - pad, x1 + pad, y1 + pad] };
  }
  C.drawOverlay = function (g, vx0, vy0, vx1, vy1) {
    if (!track) return;
    if (!cache || cache.track !== track) cache = build();
    const b = cache.box;
    if (b[2] < vx0 || b[0] > vx1 || b[3] < vy0 || b[1] > vy1) return;   // hors de l'écran
    g.save();
    g.lineJoin = "round"; g.lineCap = "butt";
    g.save(); g.translate(7, 9);                                       // ombre portée sur la piste du dessous
    g.strokeStyle = "rgba(0,0,0,0.38)"; g.lineWidth = cache.deck + 4; g.stroke(cache.mid);
    g.restore();
    g.strokeStyle = "#a9adb2"; g.lineWidth = cache.deck; g.stroke(cache.mid);   // tablier en béton (bas-côtés compris)
    g.strokeStyle = patternFor(g, "asphalt"); g.lineWidth = 2 * TRACK_HALF_W; g.stroke(cache.mid);
    g.strokeStyle = "rgba(0,0,0,0.10)"; g.lineWidth = 16; g.stroke(cache.mid);              // trajectoire
    g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 1.6; g.stroke(cache.eL); g.stroke(cache.eR);
    g.strokeStyle = "#6d7278"; g.lineWidth = 4; g.stroke(cache.L); g.stroke(cache.R);         // parapets
    g.restore();
  };
})();

/* =========================================================
   Décor de Suzuka
   - forêts réelles (OSM) remplies d'arbres, relief des collines, étangs réels
   - parc d'attractions autour de la grande roue (réelle), pistes de karting réelles
   - rizières en damier et hameaux aux toits de tuiles gris-bleu
   ========================================================= */
(function () {
  const D = typeof JAPAN_DATA !== "undefined" ? JAPAN_DATA : null;
  const PADDY = ["#6fae4a", "#7cb857", "#86bf5c", "#5f9f43"];
  const TILES = ["#4a5563", "#56606d", "#3f4954", "#6b5d55"];
  const FUN = ["#e74c3c", "#f1c40f", "#3498db", "#9b59b6", "#2ecc71", "#e67e22"];
  DecorKit.attach(CIRCUITS.japan, 1962, (k) => {
    const N = track.N, E3 = track.e3, rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr) => { const out = []; for (let i = 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const forest = new Path2D(), water = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const inForest = (x, y) => hit.isPointInPath(forest, x, y);
    const inWater = (x, y) => hit.isPointInPath(water, x, y);

    // ---- 1) Relief des collines ----
    for (let q = 0; q < 420; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 160 + rnd() * 380;
      if (!k.reachable(x, y, R * 1.3)) continue;
      k.poly(rnd() < 0.55 ? "hillDark" : "hillLight", k.blob(x, y, R, 18, 0.35, 0.6 + rnd() * 0.4));
    }

    // ---- 2) Données réelles : forêts, étangs, pistes de karting ----
    if (D) {
      for (const r of D.forest) { const pts = W(r); k.poly("forestFloor", pts); addPath(forest, pts); }
      for (const r of D.water) { const pts = W(r); k.poly("pondEdge", pts); k.poly("pond", pts); addPath(water, pts); }
      for (const r of D.karting) { const pts = W(r); k.line("kartEdge", pts, 12); k.line("kart", pts, 12); for (const p of pts) k.claim(p[0], p[1], 14); }
    }

    // ---- 3) Parc d'attractions autour de la grande roue ----
    if (D && D.wheel) {
      const [wx0, wy0, wr] = D.wheel, [[wx, wy]] = W([wx0, wy0]), R = wr * PX_PER_M;
      k.claim(wx, wy, R + 20);
      k.circle("plaza", wx, wy, R + 30);
      for (let t = 0; t < 260; t++) {                                   // manèges et pavillons colorés
        const a = rnd() * 6.283, d = R + 40 + rnd() * 320, x = wx + Math.cos(a) * d, y = wy + Math.sin(a) * d;
        const pts = rnd() < 0.4 ? k.blob(x, y, 10 + rnd() * 14, 10, 0.15) : k.oRect(x, y, rnd() * 3.14, 18 + rnd() * 26, 14 + rnd() * 18);
        if (inWater(x, y) || !k.areaOK(pts, 90)) continue;
        k.take(pts);
        k.poly("bSh", k.shift(pts, 4, 5));
        k.poly("fun" + Math.floor(rnd() * FUN.length), pts);
        k.poly("bEdge", pts);
      }
      // la roue (vue de dessus, inclinée) : jante, rayons, nacelles — par-dessus tout
      k.poly("wheelSh", [[wx - 4, wy], [wx + 4, wy], [wx + R * 0.9 + 6, wy + R * 1.1], [wx + R * 0.9 - 6, wy + R * 1.1]]);
      k.ellipse("wheelRim", wx, wy, R, R * 0.35, 0);
      for (let s = 0; s < 16; s++) {
        const a = s / 16 * 6.283, ex = wx + Math.cos(a) * R, ey = wy + Math.sin(a) * R * 0.35;
        k.line("wheelSpoke", [[wx, wy], [ex, ey]], R);
        k.circle("gondola" + (s % FUN.length), ex, ey, 3.2);
      }
      k.circle("wheelHub", wx, wy, 5);
      k.label(wx, wy - R * 0.35 - 22, 0, "Ferris wheel", 13, "rgba(255,255,255,0.8)", true);
    }

    // ---- 4) Hameaux : maisons aux toits de tuiles gris-bleu ----
    for (let v = 0; v < 6; v++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [cx, cy] = k.at(i, sg, E3[i] + 300 + rnd() * 250);
      if (inForest(cx, cy) || !k.free(cx, cy, 200)) continue;
      const ang = rnd() * 3.14;
      for (let t = 0; t < 40; t++) {
        const x = cx + (rnd() - 0.5) * 340, y = cy + (rnd() - 0.5) * 260;
        const pts = k.oRect(x, y, ang + (rnd() < 0.5 ? 0 : 1.5708), 22 + rnd() * 16, 16 + rnd() * 8);
        if (inForest(x, y) || inWater(x, y) || !k.areaOK(pts, 130)) continue;
        k.take(pts);
        k.circle("garden", x + 3, y + 3, 18);
        k.building(pts, "tile" + Math.floor(rnd() * TILES.length));
      }
    }

    // bruit à basse fréquence : zones de rizières et bosquets répartis naturellement
    const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
    const noise = (x, y) => (Math.sin(x / 420 + ph[0]) + Math.sin(y / 360 + ph[1]) + Math.sin((x + y) / 600 + ph[2])) / 3;
    let cy0 = 0; for (let i = 0; i < N; i++) cy0 += track.y[i]; cy0 /= N;

    // ---- 5) Rizières : par zones, au sud du circuit (parcelles inondées séparées par des digues) ----
    const fa = 0.18, cw = 120, ch = 80, ux = Math.cos(fa), uy = Math.sin(fa);
    for (let u = -track.W; u < track.W * 2; u += cw) {
      for (let v = -track.H; v < track.H * 2; v += ch) {
        const cx = u * ux - v * uy, cy = u * uy + v * ux;
        if (cy < cy0 || noise(cx, cy) < 0.15) continue;                     // seulement certaines zones, au sud
        if (!k.inWorld(cx, cy, -100) || k.inside(cx, cy) || inForest(cx, cy) || inWater(cx, cy) || !k.free(cx, cy, 150) || !k.clear(cx, cy, 60)) continue;
        const pts = k.oRect(cx, cy, fa, cw - 6, ch - 6);
        if (!pts.every((p) => k.reachable(p[0], p[1], 4) && !inForest(p[0], p[1]))) continue;
        k.poly("paddy" + Math.floor(rnd() * PADDY.length), pts);
        k.poly("levee", pts);
        if (rnd() < 0.5) k.line("paddyShine", [[cx - ux * 30 - uy * 10, cy - uy * 30 + ux * 10], [cx + ux * 20 - uy * 10, cy + uy * 20 + ux * 10]], 4);
      }
    }

    // ---- 6) Arbres : forêts réelles bien remplies, quelques arbres isolés ailleurs ----
    const STEP = 18;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const f = inForest(x, y);
        const grove = noise(x, y) < -0.35;                                 // bosquets
        if (!f && !(grove && rnd() < 0.75) && rnd() > 0.03) continue;     // ailleurs : arbres épars
        if (inWater(x, y) || !k.free(x, y, 70)) continue;
        const r = 8 + rnd() * 7;
        if (!k.clear(x, y, r * 0.8)) continue;
        if (rnd() < 0.55) k.fir(x, y, r);                                 // pins
        else { k.circle("treeSh", x + r * 0.5, y + r * 0.6, r); k.circle("tree" + Math.floor(rnd() * 3), x, y, r); }
      }
    }

    k.boards(13, 4);
  }, [
    { n: "hillDark", fill: "rgba(0,25,5,0.12)" },
    { n: "hillLight", fill: "rgba(220,255,180,0.05)" },
    { n: "forestFloor", fill: "#2f6a2e" },
    ...PADDY.map((c, q) => ({ n: "paddy" + q, fill: c })),
    { n: "paddyShine", stroke: "rgba(200,235,255,0.35)", w: 2 },
    { n: "levee", stroke: "#a89a6a", w: 3 },
    { n: "pondEdge", stroke: "#b9ad84", w: 6 },
    { n: "pond", fill: "#3a7fa0" },
    { n: "plaza", fill: "#d9d2c0" },
    { n: "kartEdge", stroke: "#e8e8e8", w: 11 },
    { n: "kart", stroke: "#45484e", w: 8 },
    { n: "garden", fill: "rgba(90,150,70,0.55)" },
    { n: "bSh", fill: "rgba(0,0,0,0.25)" },
    ...FUN.map((c, q) => ({ n: "fun" + q, fill: c })),
    ...TILES.map((c, q) => ({ n: "tile" + q, fill: c })),
    { n: "bEdge", stroke: "rgba(30,30,35,0.55)", w: 1.1 },
    { n: "bRidge", stroke: "rgba(210,215,225,0.4)", w: 1.4 },
    { n: "treeSh", fill: "rgba(0,0,0,0.26)" },
    ...["#2a5a2b", "#346b34", "#3f793d"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "firSh", fill: "rgba(0,0,0,0.3)" },
    ...["#173d22", "#1d4828", "#24532e"].map((c, q) => ({ n: "fir" + q, fill: c })),
    ...["#d62828", "#f2f2f2", "#1f3f8f", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c })),
    // par-dessus la piste : la grande roue
    { n: "wheelSh", fill: "rgba(0,0,0,0.25)", after: true },
    { n: "wheelSpoke", stroke: "rgba(235,238,242,0.85)", w: 1.4, after: true },
    { n: "wheelRim", stroke: "#f2f4f6", w: 3.5, after: true },
    ...FUN.map((c, q) => ({ n: "gondola" + q, fill: c, after: true })),
    { n: "wheelHub", fill: "#d0d4d9", after: true }
  ]);
})();
