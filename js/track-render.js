"use strict";

/* =========================================================
   Dessin du circuit (pré-dessiné par morceaux) et minimap
   ========================================================= */
let patterns = null;       // petites textures
const patCache = new WeakMap();
const chunks = new Map();
let trackPaths = null;
let miniCanvas = null;
let miniInfo = null;

function makeNoise(w, base, spread, dots) {
  const c = document.createElement("canvas");
  c.width = c.height = w;
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, w, w);
  let seed = 12345;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < dots; i++) {
    const v = Math.floor((rnd() - 0.5) * spread);
    g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`;
    g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * w), 2, 2);
  }
  return c;
}

function patternFor(g, name) {
  if (!patterns) {
    patterns = {
      grass: makeNoise(128, theme.ground, 70, 900),
      asphalt: makeNoise(128, theme.asphalt, 40, 700),
      gravel: makeNoise(128, theme.gravel, 90, 900)
    };
  }
  let m = patCache.get(g);
  if (!m) { m = {}; patCache.set(g, m); }
  if (!m[name]) m[name] = g.createPattern(patterns[name], "repeat");
  return m[name];
}

// Bande autour de la piste de demi-largeur "off" (tableau), à remplir en "evenodd"
function stripPath(off, add) {
  const p = new Path2D();
  const N = track.N;
  for (const sg of [1, -1]) {
    for (let i = 0; i < N; i++) {
      const o = (off[i] + (add || 0)) * sg;
      const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
      if (i === 0) p.moveTo(X, Y); else p.lineTo(X, Y);
    }
    p.closePath();
  }
  return p;
}

function loopPath(offFn, sg) {
  const p = new Path2D();
  const N = track.N;
  for (let i = 0; i < N; i++) {
    const o = offFn(i) * sg;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    if (i === 0) p.moveTo(X, Y); else p.lineTo(X, Y);
  }
  p.closePath();
  return p;
}

function standPaths(i0, i1, side, offA, offB, rnd) {
  const palette = ["#c0392b", "#2c6fb7", "#e5e5e5", "#f0b429", "#6b7280"];
  const paths = palette.map(() => new Path2D());
  const N = track.N;
  for (let i = i0; i < i1; i += 3) {
    const a = (i + N) % N, b = (i + 3 + N) % N;
    const pa1 = [track.x[a] + track.nx[a] * side * (track.e3[a] + offA), track.y[a] + track.ny[a] * side * (track.e3[a] + offA)];
    const pa2 = [track.x[a] + track.nx[a] * side * (track.e3[a] + offB), track.y[a] + track.ny[a] * side * (track.e3[a] + offB)];
    const pb1 = [track.x[b] + track.nx[b] * side * (track.e3[b] + offA), track.y[b] + track.ny[b] * side * (track.e3[b] + offA)];
    const pb2 = [track.x[b] + track.nx[b] * side * (track.e3[b] + offB), track.y[b] + track.ny[b] * side * (track.e3[b] + offB)];
    const p = paths[Math.floor(rnd() * palette.length)];
    p.moveTo(pa1[0], pa1[1]); p.lineTo(pb1[0], pb1[1]); p.lineTo(pb2[0], pb2[1]); p.lineTo(pa2[0], pa2[1]); p.closePath();
  }
  return { palette, paths };
}

function prepareTrackPaths() {
  const N = track.N;
  const e0 = new Float64Array(N).fill(TRACK_HALF_W);
  const P = {};
  P.wall = stripPath(track.e3, 6);
  P.grass = stripPath(track.e3, 0);
  P.gravel = stripPath(track.e2, 0);
  P.kerbBase = stripPath(track.e1, 0);
  P.asphalt = stripPath(e0, 0);

  // vibreurs rouges
  P.kerbRed = new Path2D();
  for (const sg of [1, -1]) {
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      if (track.e1[i] - TRACK_HALF_W < 1.2) continue;
      if (Math.floor(track.s[i] / 14) % 2 !== 0) continue;
      const q = [[i, TRACK_HALF_W], [j, TRACK_HALF_W], [j, track.e1[j]], [i, track.e1[i]]];
      q.forEach(([m, o], n) => {
        const X = track.x[m] + track.nx[m] * o * sg, Y = track.y[m] + track.ny[m] * o * sg;
        if (n === 0) P.kerbRed.moveTo(X, Y); else P.kerbRed.lineTo(X, Y);
      });
      P.kerbRed.closePath();
    }
  }

  P.edgeL = loopPath(() => TRACK_HALF_W - 2, 1);
  P.edgeR = loopPath(() => TRACK_HALF_W - 2, -1);
  // glissières : côté stands, elles passent derrière la voie des stands
  const armco = (sg) => (i) => Math.max(track.e3[i] + 3, OPT.tyres && track.pitIdx[i] && sg === PIT_SIDE ? TRACK_HALF_W + track.pitW[i] + 7 : 0);
  P.armcoL = loopPath(armco(1), 1);
  P.armcoR = loopPath(armco(-1), -1);
  P.centre = loopPath(() => 0, 1);

  // piles de pneus dans les virages
  P.tyres = new Path2D();
  for (const sg of [1, -1]) {
    for (let i = 0; i < N; i += 3) {
      if (track.cf[i] < 0.5) continue;
      if (OPT.tyres && track.pitIdx[i] && sg === PIT_SIDE) continue;   // pas dans la voie des stands
      const o = (track.e3[i] + 8) * sg;
      const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
      P.tyres.moveTo(X + 3.5, Y);
      P.tyres.arc(X, Y, 3.5, 0, Math.PI * 2);
    }
  }

  // tribunes et bâtiment des stands
  const rnd = mulberry(7);
  P.stands = [];
  const L = track.length;
  const idxS = (sv) => { let i = 0; while (i < N - 1 && track.s[i] < (sv + L) % L) i++; return i; };
  for (const [sv, n] of circuit.stands.straights) P.stands.push(standPaths(idxS(sv), idxS(sv) + n, -PIT_SIDE, 14, 38, rnd));
  for (const nm of circuit.stands.corners) {
    const c = track.corners.find((q) => q.name === nm);
    if (c) P.stands.push(standPaths(c.i - 25, c.i + 25, -c.turn, 56, 78, rnd));
  }
  // bâtiment des stands (côté intérieur, le long de la ligne droite des stands)
  P.pits = new Path2D();
  if (!circuit.pit.none) {                           // (circuits de drift : pas de stands)
  const pitsFrom = (i) => Math.max(track.e3[i] + 40, TRACK_HALF_W + PIT_W + 14);   // façade : toujours derrière les emplacements
  const i0 = idxS(circuit.pit.building), i1 = i0 + 190;
  for (let m = i0; m <= i1; m++) {
    const i = (m + N) % N, o = pitsFrom(i) * PIT_SIDE;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    if (m === i0) P.pits.moveTo(X, Y); else P.pits.lineTo(X, Y);
  }
  // profondeur du bâtiment : 60 px par défaut ; avec pit.fit, on la réduit là où un autre tronçon de piste passe tout près
  const depthAt = (i) => {
    let o = track.e3[i] + 100;
    if (!circuit.pit.fit) return o;
    for (let t = track.e3[i] + 46; t < o; t += 4) {
      const l = locate(track.x[i] + track.nx[i] * t * PIT_SIDE, track.y[i] + track.ny[i] * t * PIT_SIDE);
      if (l.i >= 0) {
        const di = Math.abs(l.i - i), cyc = Math.min(di, N - di);
        if (cyc > 70 && l.dist < TRACK_HALF_W + 10) return t - 4;
      }
    }
    return o;
  };
  const outer = [];
  for (let m = i0; m <= i1; m++) outer.push(depthAt((m + N) % N));
  for (let pass = 0; pass < 2; pass++) {            // lissage (minimum local) pour éviter les dents
    const cp = outer.slice();
    for (let k = 0; k < outer.length; k++) outer[k] = Math.min(cp[k], cp[Math.max(0, k - 3)], cp[Math.min(cp.length - 1, k + 3)]);
  }
  for (let m = i1; m >= i0; m--) {
    const i = (m + N) % N, o = Math.max(pitsFrom(i) + 8, outer[m - i0]) * PIT_SIDE;
    P.pits.lineTo(track.x[i] + track.nx[i] * o, track.y[i] + track.ny[i] * o);
  }
  P.pits.closePath();
  }

  // arbres
  P.trees = [new Path2D(), new Path2D(), new Path2D()];
  const tr = mulberry(99);
  for (let i = 0; i < N; i += 5) {
    for (const sg of [1, -1]) {
      if (tr() > 0.8) continue;
      const off = track.e3[i] + 95 + tr() * 110;
      const X = track.x[i] + track.nx[i] * off * sg + (tr() - 0.5) * 30;
      const Y = track.y[i] + track.ny[i] * off * sg + (tr() - 0.5) * 30;
      const l = locate(X, Y);
      if (l.i >= 0 && l.dist < track.e3[l.i] + 70) continue;
      if (theme.treeDensity < 1 && tr() > theme.treeDensity) continue;   // (appel supplémentaire seulement si moins d'arbres)
      const r = 6 + tr() * 8;
      const p = P.trees[Math.floor(tr() * 3)];
      p.moveTo(X + r, Y);
      p.arc(X, Y, r, 0, Math.PI * 2);
    }
  }
  // voie des stands : bande d'asphalte à droite de la ligne droite
  P.pitLane = new Path2D();
  P.pitOuter = new Path2D();
  const laneIdx = [];
  for (let i = 0; i < N; i++) if (track.pitIdx[i]) laneIdx.push(i);
  laneIdx.sort((a, b) => track.sRel[a] - track.sRel[b]);     // dans l'ordre de la course (l'indice 0 est au milieu)
  laneIdx.forEach((i, n) => {
    const X = track.x[i] + track.nx[i] * TRACK_HALF_W * PIT_SIDE, Y = track.y[i] + track.ny[i] * TRACK_HALF_W * PIT_SIDE;
    if (n === 0) P.pitLane.moveTo(X, Y); else P.pitLane.lineTo(X, Y);
  });
  for (let n = laneIdx.length - 1; n >= 0; n--) {
    const i = laneIdx[n], o = (TRACK_HALF_W + track.pitW[i]) * PIT_SIDE;
    P.pitLane.lineTo(track.x[i] + track.nx[i] * o, track.y[i] + track.ny[i] * o);
  }
  P.pitLane.closePath();
  laneIdx.forEach((i, n) => {
    const o = (TRACK_HALF_W + track.pitW[i]) * PIT_SIDE;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    if (n === 0) P.pitOuter.moveTo(X, Y); else P.pitOuter.lineTo(X, Y);
  });
  // muret des stands entre la piste et la voie (ouvert à l'entrée et à la sortie)
  P.pitWall = new Path2D();
  let wallOn = false;
  laneIdx.forEach((i) => {
    if (!(track.sRel[i] > PIT_S0 + PIT_GATE && track.sRel[i] < PIT_S1 - PIT_GATE)) return;
    const o = (TRACK_HALF_W + 3) * PIT_SIDE;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    if (!wallOn) { P.pitWall.moveTo(X, Y); wallOn = true; } else P.pitWall.lineTo(X, Y);
  });
  // ligne entre la voie de circulation et les emplacements
  P.pitSplit = new Path2D();
  let splitOn = false;
  laneIdx.forEach((i) => {
    if (track.pitW[i] < PIT_W - 1) return;
    const o = (TRACK_HALF_W + (PIT_FAST + PIT_BOX) / 2) * PIT_SIDE;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    if (!splitOn) { P.pitSplit.moveTo(X, Y); splitOn = true; } else P.pitSplit.lineTo(X, Y);
  });
  P.pitEntry = laneIdx[0];
  trackPaths = P;
  if (circuit.prepareDecor) circuit.prepareDecor(P);   // décor propre au circuit (ex. Monaco)
}

function drawTrackLayers(g) {
  const P = trackPaths;
  if (circuit.decorBefore) circuit.decorBefore(g, P);
  // mur
  g.fillStyle = theme.wall; g.fill(P.wall, "evenodd");
  // herbe de dégagement
  g.fillStyle = patternFor(g, "grass"); g.fill(P.grass, "evenodd");
  // gravier
  g.fillStyle = patternFor(g, "gravel"); g.fill(P.gravel, "evenodd");
  // base blanche des vibreurs puis asphalte
  g.fillStyle = theme.kerbBase; g.fill(P.kerbBase, "evenodd");
  g.fillStyle = patternFor(g, "asphalt"); g.fill(P.asphalt, "evenodd");
  g.fillStyle = theme.kerbRed; g.fill(P.kerbRed);
  if (OPT.tyres) {
    // voie de circulation, ligne jaune, emplacements à côté numérotés et flèche d'entrée
    g.fillStyle = patternFor(g, "asphalt"); g.fill(P.pitLane);
    g.fillStyle = "rgba(255,255,255,0.05)"; g.fill(P.pitLane);
    g.strokeStyle = "rgba(255,210,60,0.9)"; g.lineWidth = 1.8; g.stroke(P.pitOuter);
    g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 1.5; g.setLineDash([10, 7]); g.stroke(P.pitSplit); g.setLineDash([]);
    g.lineCap = "round";
    g.strokeStyle = "#6f767e"; g.lineWidth = 6; g.stroke(P.pitWall);
    g.strokeStyle = "#e9ecef"; g.lineWidth = 3; g.stroke(P.pitWall);
    g.lineCap = "butt";
    g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 1.5; g.font = "bold 11px Arial"; g.textAlign = "center";
    track.bays.forEach((b, kb) => {
      g.save();
      g.translate(b.x, b.y); g.rotate(b.angle);
      g.strokeRect(-17, -11, 34, 22);
      g.fillStyle = "rgba(255,255,255,0.7)"; g.fillText(String(kb + 1), 0, 4);
      g.restore();
    });
    {
      const i = P.pitEntry, o = (TRACK_HALF_W + PIT_FAST + 2) * PIT_SIDE;
      g.save();
      g.translate(track.x[i] + track.nx[i] * o, track.y[i] + track.ny[i] * o);
      g.rotate(Math.atan2(track.ty[i], track.tx[i]));
      g.fillStyle = "rgba(255,210,60,0.9)"; g.font = "bold 13px Arial"; g.textAlign = "left";
      g.fillText("PIT ►", 20, 5);
      g.restore();
    }
  }
  // trajectoire (gomme)
  g.strokeStyle = "rgba(0,0,0,0.10)"; g.lineWidth = 16; g.stroke(P.centre);
  // lignes de bord
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 1.6;
  g.stroke(P.edgeL); g.stroke(P.edgeR);
  // glissières
  g.strokeStyle = "#a9b0b9"; g.lineWidth = 3;
  g.stroke(P.armcoL); g.stroke(P.armcoR);
  g.fillStyle = "#17181a"; g.fill(P.tyres);
  g.strokeStyle = "#f2f2f2"; g.lineWidth = 0.8; g.stroke(P.tyres);

  // bâtiment des stands
  g.fillStyle = theme.pitBuilding; g.fill(P.pits);
  g.strokeStyle = "#7b838c"; g.lineWidth = 2; g.stroke(P.pits);

  // tribunes
  for (const st of P.stands) {
    st.paths.forEach((p, k) => { g.fillStyle = st.palette[k]; g.fill(p); });
  }

  // arbres
  const cols = theme.trees;
  P.trees.forEach((p, k) => { g.fillStyle = cols[k]; g.fill(p); });

  // ligne d'arrivée (damier) + cases de la grille de départ
  const i0 = 0;
  const ang = Math.atan2(track.ty[i0], track.tx[i0]);
  g.save();
  g.translate(track.x[i0], track.y[i0]);
  g.rotate(ang);
  const cell = (2 * TRACK_HALF_W) / 11;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 11; c++) {
      g.fillStyle = (r + c) % 2 ? "#111" : "#f5f5f5";
      g.fillRect(r * cell - cell, -TRACK_HALF_W + c * cell, cell, cell);
    }
  }
  g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 1.5;
  for (const [so, lat] of [[-28, -12], [-60, 12]]) {
    g.strokeRect(so - 11, lat - 6, 20, 12);
  }
  g.restore();

  // portes de secteur (discrètes)
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    const gt = track.gates[k];
    g.beginPath();
    g.moveTo(gt.x - gt.nx * TRACK_HALF_W, gt.y - gt.ny * TRACK_HALF_W);
    g.lineTo(gt.x + gt.nx * TRACK_HALF_W, gt.y + gt.ny * TRACK_HALF_W);
    g.stroke();
  }

  // zones DRS : repère vert + inscription au sol
  for (const z of track.drsZones) {
    const i = z[0];
    g.save();
    g.translate(track.x[i], track.y[i]);
    g.rotate(Math.atan2(track.ty[i], track.tx[i]));
    g.fillStyle = "rgba(90,255,150,0.55)";
    g.fillRect(0, -TRACK_HALF_W, 4, 2 * TRACK_HALF_W);
    g.font = "bold 22px Arial";
    g.textAlign = "left";
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.fillText("DRS", 14, 8);
    g.restore();
  }

  // noms des virages et des lignes droites
  g.font = "bold 30px Arial";
  g.textAlign = "center";
  g.lineWidth = 4;
  const hidden = circuit.hiddenCorners || [];
  for (const c of track.corners) {
    const name = hidden.includes(c.name) ? "" : c.name;
    if (!name) continue;
    const i = c.i, o = (track.e3[i] + 44) * -c.turn;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    g.strokeStyle = "rgba(0,0,0,0.55)"; g.strokeText(name, X, Y);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.fillText(name, X, Y);
  }
  const straightNames = circuit.straightNames;
  g.font = "bold 24px Arial";
  for (const m of track.marks) {
    const i = m.i, o = track.e3[i] + 34;
    const X = track.x[i] - track.nx[i] * o, Y = track.y[i] - track.ny[i] * o;
    g.strokeStyle = "rgba(0,0,0,0.5)"; g.strokeText(straightNames[m.name], X, Y);
    g.fillStyle = "rgba(255,255,255,0.7)"; g.fillText(straightNames[m.name], X, Y);
  }
}

function renderChunk(cx, cy) {
  const c = document.createElement("canvas");
  c.width = c.height = CH + 2;
  const g = c.getContext("2d");
  g.translate(1 - cx * CH, 1 - cy * CH);
  g.fillStyle = patternFor(g, "grass");
  g.fillRect(cx * CH - 1, cy * CH - 1, CH + 2, CH + 2);
  drawTrackLayers(g);
  if (circuit.decorAfter) circuit.decorAfter(g, trackPaths);
  return c;
}

function chunkKey(cx, cy) { return cx * 1000 + cy; }

function chunkNearTrack(cx, cy) {
  const mx = cx * CH + CH / 2, my = cy * CH + CH / 2;
  const lim = CH * 0.72 + 290 + (circuit.chunkReach || 0);
  for (let i = 0; i < track.N; i += 4) {
    if (Math.abs(track.x[i] - mx) < lim && Math.abs(track.y[i] - my) < lim) {
      if (Math.hypot(track.x[i] - mx, track.y[i] - my) < lim) return true;
    }
  }
  return false;
}

async function prepareChunks(onProgress) {
  const cols = Math.ceil(track.W / CH), rows = Math.ceil(track.H / CH);
  const list = [];
  for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) if (chunkNearTrack(cx, cy)) list.push([cx, cy]);
  for (let n = 0; n < list.length; n++) {
    const [cx, cy] = list[n];
    chunks.set(chunkKey(cx, cy), renderChunk(cx, cy));
    if (n % 4 === 0) {
      if (onProgress) onProgress((n + 1) / list.length);
      await new Promise((r) => setTimeout(r, 0));
    }
  }
}

function drawWorld(g, x0, y0, x1, y1) {
  g.fillStyle = patternFor(g, "grass");
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (circuit.worldBase) circuit.worldBase(g, x0, y0, x1, y1);   // fond lointain propre au circuit (ex. la mer à Djeddah)
  for (let cx = Math.floor(x0 / CH); cx <= Math.floor(x1 / CH); cx++) {
    for (let cy = Math.floor(y0 / CH); cy <= Math.floor(y1 / CH); cy++) {
      const ch = chunks.get(chunkKey(cx, cy));
      if (ch) g.drawImage(ch, cx * CH - 1, cy * CH - 1);
    }
  }
}

function buildMinimap() {
  const MW = 230, MH = 130, pad = 8;
  const scale = Math.min((MW - 2 * pad) / track.W, (MH - 2 * pad) / track.H) * 1.0;
  const ox = (MW - track.W * scale) / 2, oy = (MH - track.H * scale) / 2;
  miniCanvas = document.createElement("canvas");
  miniCanvas.width = MW; miniCanvas.height = MH;
  const g = miniCanvas.getContext("2d");
  g.fillStyle = "rgba(10,12,16,0.7)";
  g.fillRect(0, 0, MW, MH);
  g.strokeStyle = "rgba(255,255,255,0.85)";
  g.lineWidth = 3; g.lineJoin = "round";
  g.beginPath();
  for (let i = 0; i < track.N; i += 3) {
    const X = ox + track.x[i] * scale, Y = oy + track.y[i] * scale;
    if (i === 0) g.moveTo(X, Y); else g.lineTo(X, Y);
  }
  g.closePath(); g.stroke();
  g.fillStyle = "#fff";
  g.fillRect(ox + track.x[0] * scale - 2, oy + track.y[0] * scale - 2, 4, 4);
  miniInfo = { MW, MH, scale, ox, oy };
}