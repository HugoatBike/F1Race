"use strict";

/* =========================================================
   Circuit : Bahreïn (Sakhir, Bahreïn)
   5,412 km, 15 virages, sens horaire (les virages à droite sont positifs). Tracé relevé sur le plan du
   circuit puis ajusté en droites et arcs de cercle (écart moyen ~0,6 m par rapport au plan), mis à l'échelle réelle
   (rayon mini ~18 m : l'épingle du virage 10).
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), cap initial "heading" du plan (vers la gauche).
   Le moteur n'a pas de dénivelé : les petites bosses du circuit ne sont pas rendues.
   Les virages portent le numéro du plan (T1 à T15) ; les petits arcs intermédiaires sont masqués.
   ========================================================= */
CIRCUITS.bahrain = {
  id: "bahrain",
  name: "Bahreïn (Sakhir)",
  length: "5,41 km",
  heading: -179.91,               // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  halfWidth: 40,                 // piste un peu plus étroite que le défaut (épingles de 18 m de rayon)
  chunkReach: 250,               // le décor (dunes, palmiers) est dessiné un peu plus loin autour de la piste
  runoff: 0.3,                   // zones de dégagement réduites pour ne pas se chevaucher dans les épingles
  segments: [
    ["S", "pit", 677.60],
    ["A", "a1", 91.3, 8.00],
    ["A", "a2", 143.8, -16.76],
    ["A", "a3", 27.2, 26.71],
    ["A", "T1", 17.7, 84.41],
    ["A", "a4", 50.6, 29.89],
    ["S", "s1", 35.95],
    ["A", "a5", 28.9, -23.95],
    ["A", "T2", 44.4, -25.90],
    ["A", "a6", 65.4, -14.62],
    ["A", "a7", 634.6, 5.47],
    ["A", "T3", 71.9, 16.29],
    ["S", "s2", 30.76],
    ["A", "a8", 125.9, 8.94],
    ["S", "s3", 503.80],
    ["A", "a9", 106.4, 10.61],
    ["A", "T4", 18.3, 55.91],
    ["A", "a10", 81.6, 8.53],
    ["A", "a11", 41.1, 37.43],
    ["A", "a12", 66.2, 15.17],
    ["A", "a13", 387.1, 6.35],
    ["A", "a14", 632.5, -13.18],
    ["A", "a15", 43.2, -16.28],
    ["A", "T5", 81.8, 15.38],
    ["A", "a16", 53.9, -18.09],
    ["A", "a17", 391.5, 5.34],
    ["A", "a18", 57.1, 29.85],
    ["A", "T6", 35.0, 27.01],
    ["A", "a19", 377.9, -2.68],
    ["A", "a20", 61.7, 14.21],
    ["S", "s4", 35.20],
    ["A", "a21", 42.0, -22.57],
    ["A", "a22", 122.2, 10.29],
    ["A", "T7", 40.7, -38.01],
    ["A", "a23", 241.7, -7.73],
    ["S", "s5", 161.51],
    ["A", "a24", 31.1, 17.83],
    ["A", "a25", 18.6, 34.64],
    ["A", "T8", 36.9, 17.83],
    ["A", "a26", 18.0, 66.26],
    ["A", "a27", 154.9, 14.12],
    ["S", "s6", 253.99],
    ["A", "a28", 105.3, -9.58],
    ["S", "s7", 17.94],
    ["A", "T9", 71.9, -49.18],
    ["A", "a29", 217.5, -5.98],
    ["A", "a30", 78.2, -11.37],
    ["A", "T10", 17.9, -104.43],
    ["A", "a31", 2148.6, -6.15],
    ["S", "s8", 420.31],
    ["A", "a32", 130.4, -14.22],
    ["A", "a33", 30.6, -54.39],
    ["A", "a34", 51.3, -23.79],
    ["S", "s9", 28.56],
    ["A", "T11", 99.7, -23.82],
    ["A", "a35", 145.1, -38.28],
    ["A", "a36", 327.1, -10.14],
    ["A", "a37", 173.6, 19.87],
    ["A", "a38", 94.4, 25.87],
    ["A", "T12", 53.5, 13.25],
    ["A", "a39", 76.1, -14.51],
    ["A", "a40", 46.3, 14.82],
    ["A", "a41", 93.2, 12.34],
    ["A", "a42", 138.1, 25.62],
    ["A", "a43", 3085.8, 1.97],
    ["A", "a44", 83.4, 40.42],
    ["A", "T13", 52.3, 24.33],
    ["A", "a45", 37.4, 37.47],
    ["A", "a46", 100.8, 21.34],
    ["S", "s10", 716.77],
    ["A", "T14", 39.7, 35.25],
    ["A", "a47", 19.5, 41.59],
    ["A", "a48", 31.6, 16.30],
    ["A", "a49", 858.2, 2.74],
    ["A", "T15", 55.1, 20.81],
    ["A", "a50", 128.3, -8.84],
    ["A", "a51", 81.1, 13.98],
    ["S", "s11", 105.56],
    ["S", "s12", 230.13]
  ],

  // fin des secteurs (fraction de la longueur du tour) : S1 après le virage 4/5, S2 après le virage 12
  sectors: [0.3305, 0.7319],

  // zones DRS : ligne droite des stands (avant et après la ligne), ligne T3-T4, ligne T10-T11
  drsStraights: ["pit", "a8", "s3", "a31", "s8", "s12"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Ligne des stands" },
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48", "a49", "a50", "a51"],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["T1", "T4", "T14"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },

  // ambiance désertique de Sakhir : sable, quelques palmiers
  theme: {
    ground: "#cdb27b", bg: "#c3a96f", gravel: "#bfae86", wall: "#9aa0a8",
    trees: ["#6f8a45", "#7d9a4f", "#8aa85a"], treeDensity: 0.07,
    dustGravel: "190,170,125", dustGround: "205,180,125"
  }
};

/* =========================================================
   Décor de Sakhir : dunes et ondulations de sable, rochers, palmiers, arbustes, paddock (garages, parkings,
   tour du circuit), toit de la tribune principale, panneaux publicitaires et mâts d'éclairage.
   prepareDecor / decorBefore / decorAfter sont appelées par le moteur (track-render.js) et dessinées une seule fois.
   ========================================================= */
(function () {
  const C = CIRCUITS.bahrain;
  let S = null;
  const key = (cx, cy) => cx * 1000 + cy;
  const chunkOf = (g) => { const t = g.getTransform(); return [Math.round((1 - t.e) / CH), Math.round((1 - t.f) / CH)]; };
  function newBucket() {
    const P = () => new Path2D();
    return { dune1: P(), dune2: P(), ripple: P(), hillSh: P(), hill: P(), hillHi: P(), lot: P(), lotLine: P(), car: [P(), P(), P()],
      gSh: P(), roof: [P(), P()], roofStripe: P(), shrub: [P(), P()], palmSh: P(), palm: P(), palmC: P(),
      board: [P(), P(), P(), P()], mast: P(), glow: P(), towerSh: P(), tower: P(), towerTop: P(), canopy: P(), canopyLn: P() };
  }
  function addTo(map, x0, y0, x1, y1, fn) {
    for (let cx = Math.floor((x0 - 10) / CH); cx <= Math.floor((x1 + 10) / CH); cx++) for (let cy = Math.floor((y0 - 10) / CH); cy <= Math.floor((y1 + 10) / CH); cy++) {
      const k = key(cx, cy); let b = map.get(k); if (!b) { b = newBucket(); map.set(k, b); } fn(b);
    }
  }
  const box = (map, x, y, r, fn) => addTo(map, x - r, y - r, x + r, y + r, fn);
  function poly(p, pts) { p.moveTo(pts[0][0], pts[0][1]); for (let q = 1; q < pts.length; q++) p.lineTo(pts[q][0], pts[q][1]); p.closePath(); }
  function ellipse(p, x, y, rx, ry, a) { p.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * rx); p.ellipse(x, y, rx, ry, a, 0, 6.2832); }

  C.prepareDecor = function () {
    const N = track.N, X = track.x, Y = track.y, NX = track.nx, NY = track.ny, TX = track.tx, TY = track.ty, E3 = track.e3;
    const rnd = mulberry(1977);
    const B = new Map();
    S = { B };
    const used = [];                                   // cercles occupés par le paddock : [x, y, r]
    const free = (x, y, m) => { const l = locate(x, y); return l.i < 0 || l.dist >= E3[l.i] + m; };
    const clear = (x, y, r) => { for (const u of used) if (Math.hypot(u[0] - x, u[1] - y) < u[2] + r) return false; return true; };
    const idxAtS = (sv) => { let best = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = Math.abs(track.sRel[i] - sv); if (d < bd) { bd = d; best = i; } } return best; };

    // ---- 1) Dunes et ondulations de sable (sous tout le reste) ----
    for (let q = 0; q < 700; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, rx = 70 + rnd() * 230, ry = 25 + rnd() * 80, a = rnd() * 3.1416;
      const light = rnd() < 0.5;
      box(B, x, y, rx, (b) => ellipse(light ? b.dune2 : b.dune1, x, y, rx, ry, a));
    }
    for (let q = 0; q < 900; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, L = 25 + rnd() * 60, a = (rnd() - 0.5) * 0.5;
      box(B, x, y, L, (b) => { b.ripple.moveTo(x - L, y); b.ripple.quadraticCurveTo(x, y - 4 - a * 20, x + L, y + a * 30); });
    }

    // ---- 2) Paddock : garages, parkings et tour, derrière le bâtiment des stands ----
    {
      const sA = circuit.pit.building, i0 = idxAtS(sA);
      const rows = [[i0, 190]];
      const off = (i) => E3[i] + 140;
      // parking (grand rectangle d'asphalte clair) et garages
      for (let m = i0 + 6; m < i0 + 190; m += 22) {
        const i = m % N;
        const len = 100, dep = 46, o0 = off(i) + 8;
        const Q = (u, v) => [X[i] + TX[i] * u + NX[i] * v, Y[i] + TY[i] * u + NY[i] * v];
        const pts = [Q(-len / 2, o0), Q(len / 2, o0), Q(len / 2, o0 + dep), Q(-len / 2, o0 + dep)];
        const sh = pts.map(([a, b]) => [a + 6, b + 8]);
        if (!pts.every((p) => free(p[0], p[1], 120))) continue;
        const stripe = [Q(-len / 2, o0), Q(len / 2, o0), Q(len / 2, o0 + 6), Q(-len / 2, o0 + 6)];
        const cx = X[i] + NX[i] * (o0 + dep / 2), cy = Y[i] + NY[i] * (o0 + dep / 2);
        used.push([cx, cy, 55]);
        addTo(B, cx - 120, cy - 120, cx + 120, cy + 120, (b) => { poly(b.gSh, sh); poly(b.roof[(m / 22) % 2 | 0], pts); poly(b.roofStripe, stripe); });
      }
      for (let m = i0 + 10; m < i0 + 190; m += 40) {                    // parkings derrière les garages
        const i = m % N, o0 = off(i) + 80, len = 150, dep = 70;
        const Q = (u, v) => [X[i] + TX[i] * u + NX[i] * v, Y[i] + TY[i] * u + NY[i] * v];
        const pts = [Q(-len / 2, o0), Q(len / 2, o0), Q(len / 2, o0 + dep), Q(-len / 2, o0 + dep)];
        if (!pts.every((p) => free(p[0], p[1], 200))) continue;
        const cx = X[i] + NX[i] * (o0 + dep / 2), cy = Y[i] + NY[i] * (o0 + dep / 2);
        used.push([cx, cy, 70]);
        const cars = [];
        for (let c = 0; c < 20; c++) { const p = Q(-len / 2 + 10 + (c % 10) * 14, o0 + 12 + Math.floor(c / 10) * 32); if (rnd() < 0.7) cars.push([p[0], p[1], Math.floor(rnd() * 3)]); }
        addTo(B, cx - 100, cy - 100, cx + 100, cy + 100, (b) => {
          poly(b.lot, pts);
          for (let r = 0; r < 4; r++) { const a = Q(-len / 2 + 6, o0 + 8 + r * 16), z = Q(len / 2 - 6, o0 + 8 + r * 16); b.lotLine.moveTo(a[0], a[1]); b.lotLine.lineTo(z[0], z[1]); }
          for (const cr of cars) b.car[cr[2]].rect(cr[0] - 4, cr[1] - 2, 8, 4);
        });
      }
      // tour du circuit (cercle blanc + ombre allongée), à hauteur de la ligne
      const it = idxAtS(-40), ot = E3[it] + 230;
      const tx = X[it] + NX[it] * ot, ty = Y[it] + NY[it] * ot;
      if (free(tx, ty, 150)) {
        used.push([tx, ty, 60]);
        addTo(B, tx - 120, ty - 120, tx + 120, ty + 120, (b) => {
          b.towerSh.moveTo(tx, ty - 24); b.towerSh.lineTo(tx + 90, ty + 70); b.towerSh.lineTo(tx + 66, ty + 92); b.towerSh.lineTo(tx - 22, ty + 26); b.towerSh.closePath();
          b.tower.moveTo(tx + 24, ty); b.tower.arc(tx, ty, 24, 0, 6.2832);
          b.towerTop.moveTo(tx + 13, ty); b.towerTop.arc(tx, ty, 13, 0, 6.2832);
        });
        S.tower = { x: tx, y: ty };
      }
    }

    // ---- 3) Rochers du désert, loin de la piste ----
    for (let q = 0; q < 26; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, l = locate(x, y);
      if (l.i >= 0 && l.dist < E3[l.i] + 380) continue;
      if (!clear(x, y, 80)) continue;
      const n = 7, R = 40 + rnd() * 70, pts = [];
      for (let k = 0; k < n; k++) { const a = k / n * 6.2832 + rnd() * 0.4, r = R * (0.65 + rnd() * 0.5); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75]); }
      const hi = pts.map((p) => [x + (p[0] - x) * 0.55 - 6, y + (p[1] - y) * 0.55 - 7]);
      addTo(B, x - R * 1.4, y - R * 1.4, x + R * 1.5, y + R * 1.4, (b) => { poly(b.hillSh, pts.map((p) => [p[0] + 12, p[1] + 14])); poly(b.hill, pts); poly(b.hillHi, hi); });
    }

    // ---- 4) Palmiers (bosquets) et arbustes ----
    for (let c = 0; c < 70; c++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, o = E3[i] + 70 + rnd() * 450;
      const cx = X[i] + NX[i] * sg * o, cy = Y[i] + NY[i] * sg * o;
      const k = 3 + Math.floor(rnd() * 8);
      for (let q = 0; q < k; q++) {
        const x = cx + (rnd() - 0.5) * 120, y = cy + (rnd() - 0.5) * 120;
        if (!free(x, y, 38) || !clear(x, y, 14)) continue;
        const r = 12 + rnd() * 6, ang = [];
        for (let f = 0; f < 8; f++) ang.push(f * 0.7854 + rnd() * 0.2);
        box(B, x, y, r + 8, (b) => {
          b.palmSh.moveTo(x + 8 + r * 0.8, y + 9); b.palmSh.arc(x + 8, y + 9, r * 0.8, 0, 6.2832);
          for (const a of ang) { b.palm.moveTo(x, y); b.palm.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
          b.palmC.moveTo(x + 2.5, y); b.palmC.arc(x, y, 2.5, 0, 6.2832);
        });
      }
    }
    for (let c = 0; c < 900; c++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, o = E3[i] + 40 + rnd() * 600;
      const x = X[i] + NX[i] * sg * o + (rnd() - 0.5) * 40, y = Y[i] + NY[i] * sg * o + (rnd() - 0.5) * 40;
      if (!free(x, y, 30) || !clear(x, y, 8)) continue;
      const r = 3 + rnd() * 5, sh = rnd() < 0.5 ? 0 : 1;
      box(B, x, y, r, (b) => { const p = b.shrub[sh]; p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.2832); });
    }

    // ---- 5) Panneaux publicitaires le long des grandes lignes droites ----
    for (let i = 0; i < N; i += 13) {
      if (track.cf[i] > 0.02) continue;
      const r = track.sRel[i];
      for (const sg of [1, -1]) {
        if (sg < 0 && r > -520 && r < 520) continue;            // tribunes
        if (sg > 0 && r > -700 && r < 760) continue;            // stands
        const o = E3[i] + 9, x = X[i] + NX[i] * sg * o, y = Y[i] + NY[i] * sg * o, L = 34;
        const pts = [[x - TX[i] * L / 2, y - TY[i] * L / 2], [x + TX[i] * L / 2, y + TY[i] * L / 2], [x + TX[i] * L / 2 + NX[i] * sg * 4, y + TY[i] * L / 2 + NY[i] * sg * 4], [x - TX[i] * L / 2 + NX[i] * sg * 4, y - TY[i] * L / 2 + NY[i] * sg * 4]];
        addTo(B, x - 30, y - 30, x + 30, y + 30, (b) => poly(b.board[(i / 13 | 0) % 4], pts));
      }
    }

    // ---- 6) Mâts d'éclairage (course de nuit) ----
    for (let i = 7; i < N; i += 44) {
      const sg = (i / 44 | 0) % 2 ? 1 : -1, r = track.sRel[i];
      if ((sg < 0 && r > -520 && r < 520) || (sg > 0 && r > -700 && r < 760)) continue;
      const o = E3[i] + 24, x = X[i] + NX[i] * sg * o, y = Y[i] + NY[i] * sg * o;
      addTo(B, x - 20, y - 20, x + 20, y + 20, (b) => {
        b.mast.moveTo(x, y); b.mast.lineTo(x - NX[i] * sg * 14, y - NY[i] * sg * 14);
        b.glow.moveTo(x - NX[i] * sg * 14 + 11, y - NY[i] * sg * 14); b.glow.arc(x - NX[i] * sg * 14, y - NY[i] * sg * 14, 11, 0, 6.2832);
      });
    }

    // ---- 7) Toit de la tribune principale (au-dessus des gradins de la ligne droite) ----
    {
      const iA = idxAtS(-450), iB = iA + 110 * 3 + 40;
      for (let m = iA; m < iB; m += 3) {
        const a = m % N, b2 = (m + 3) % N;
        const P = (i, v) => [X[i] - NX[i] * (E3[i] + v), Y[i] - NY[i] * (E3[i] + v)];
        const q = [P(a, 24), P(b2, 24), P(b2, 52), P(a, 52)];
        const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
        addTo(B, cx - 40, cy - 40, cx + 40, cy + 40, (b) => { poly(b.canopy, q); b.canopyLn.moveTo(q[0][0], q[0][1]); b.canopyLn.lineTo(q[3][0], q[3][1]); });
      }
    }
  };

  C.decorBefore = function (g) {
    if (!S) return;
    const [cx, cy] = chunkOf(g);
    const b = S.B.get(key(cx, cy));
    if (!b) return;
    g.fillStyle = "rgba(168,128,62,0.09)"; g.fill(b.dune1);
    g.fillStyle = "rgba(255,238,190,0.11)"; g.fill(b.dune2);
    g.strokeStyle = "rgba(150,112,52,0.28)"; g.lineWidth = 1.4; g.stroke(b.ripple);
    g.fillStyle = "rgba(60,40,15,0.30)"; g.fill(b.hillSh);
    g.fillStyle = "#a88f63"; g.fill(b.hill);
    g.fillStyle = "#c4ad80"; g.fill(b.hillHi);
    g.fillStyle = "#6d7075"; g.fill(b.lot);
    g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 1; g.stroke(b.lotLine);
    ["#d9534f", "#e8e8ec", "#4a90d9"].forEach((c, q) => { g.fillStyle = c; g.fill(b.car[q]); });
    g.fillStyle = "rgba(0,0,0,0.26)"; g.fill(b.gSh);
    g.fillStyle = "#e4e0d6"; g.fill(b.roof[0]);
    g.fillStyle = "#cfd3d8"; g.fill(b.roof[1]);
    g.fillStyle = "#d62828"; g.fill(b.roofStripe);
    g.fillStyle = "rgba(60,40,15,0.28)"; g.fill(b.shrub[0]); 
    g.fillStyle = "#7a8f4a"; g.fill(b.shrub[0]);
    g.fillStyle = "#6a7f3c"; g.fill(b.shrub[1]);
    g.fillStyle = "rgba(40,30,10,0.28)"; g.fill(b.palmSh);
    g.strokeStyle = "#3f7032"; g.lineWidth = 3.6; g.lineCap = "round"; g.stroke(b.palm);
    g.strokeStyle = "#5b9a45"; g.lineWidth = 1.4; g.stroke(b.palm);
    g.fillStyle = "#2c4a1f"; g.fill(b.palmC);
    ["#d62828", "#f2f2f2", "#2c6fb7", "#f0b429"].forEach((c, q) => { g.fillStyle = c; g.fill(b.board[q]); });
    g.fillStyle = "rgba(0,0,0,0.25)"; g.fill(b.towerSh);
    g.fillStyle = "#f1f1f3"; g.fill(b.tower);
    g.strokeStyle = "#8d949c"; g.lineWidth = 2; g.stroke(b.tower);
    g.fillStyle = "#3b5f8f"; g.fill(b.towerTop);
    g.strokeStyle = "#a9b0b9"; g.lineWidth = 1.6; g.stroke(b.mast);
    g.fillStyle = "rgba(255,244,200,0.16)"; g.fill(b.glow);
  };

  C.decorAfter = function (g) {
    if (!S) return;
    const [cx, cy] = chunkOf(g);
    const b = S.B.get(key(cx, cy));
    if (!b) return;
    g.fillStyle = "rgba(244,246,250,0.62)"; g.fill(b.canopy);
    g.strokeStyle = "rgba(214,40,40,0.9)"; g.lineWidth = 2; g.stroke(b.canopyLn);
  };
})();