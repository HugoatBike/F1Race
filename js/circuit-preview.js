"use strict";

/* =========================================================
   Aperçu du circuit sélectionné (panneau à droite du menu)
   Le contour est recalculé à partir des segments du circuit, comme buildTrack, mais sans toucher à l'état
   du jeu (track, circuit, réglages restent inchangés). Ligne de départ, sens, zones DRS et noms des virages.
   ========================================================= */
const previewCache = new Map();

// Contour d'un circuit : points (en mètres), zones DRS (indices) et virages nommés
function circuitOutline(c) {
  if (previewCache.has(c.id)) return previewCache.get(c.id);
  let x = 0, y = 0, h = (c.heading || 0) * Math.PI / 180;
  const px = [0], py = [0], drs = [], corners = [];
  const hidden = c.hiddenCorners || [];
  for (const seg of c.segments) {
    const a = px.length - 1;
    if (seg[0] === "S") {
      const n = Math.max(1, Math.round(seg[2] / 8));
      for (let k = 0; k < n; k++) { x += Math.cos(h) * seg[2] / n; y += Math.sin(h) * seg[2] / n; px.push(x); py.push(y); }
    } else {
      const R = seg[2], th = seg[3] * Math.PI / 180, n = Math.max(2, Math.round(Math.abs(th) * R / 6)), d = th / n;
      const ch = 2 * R * Math.sin(Math.abs(d) / 2);
      for (let k = 0; k < n; k++) { x += ch * Math.cos(h + d / 2); y += ch * Math.sin(h + d / 2); h += d; px.push(x); py.push(y); }
      if (!hidden.includes(seg[1]) && Math.abs(seg[3]) > 15) corners.push({ name: seg[1], i: Math.round((a + px.length - 1) / 2), turn: Math.sign(th) });
    }
    if ((c.drsStraights || []).includes(seg[1])) drs.push([a, px.length - 1]);
  }
  // fermeture de la boucle (erreur répartie, comme dans le jeu)
  const ex = px.pop(), ey = py.pop(), N = px.length;
  for (let i = 0; i < N; i++) { px[i] -= ex * i / N; py[i] -= ey * i / N; }
  let turn = 0;                                         // sens : somme des angles
  for (const seg of c.segments) if (seg[0] === "A") turn += seg[3];
  const o = { x: px, y: py, N, drs, corners, clockwise: turn > 0 };
  previewCache.set(c.id, o);
  return o;
}

function drawCircuitPreview() {
  const cv = document.querySelector("#previewCanvas");
  if (!cv || typeof CIRCUITS === "undefined") return;
  const c = CIRCUITS[circuitSelect && circuitSelect.value] || CIRCUITS[defaultCircuitId()];
  if (!c) return;
  let o = circuitOutline(c);
  // circuit très allongé (ex. Djeddah) : on le fait pivoter d'un quart de tour pour qu'il remplisse le cadre
  let rotated = false;
  {
    let w0 = Infinity, w1 = -Infinity, h0 = Infinity, h1 = -Infinity;
    for (let i = 0; i < o.N; i++) { w0 = Math.min(w0, o.x[i]); w1 = Math.max(w1, o.x[i]); h0 = Math.min(h0, o.y[i]); h1 = Math.max(h1, o.y[i]); }
    if (h1 - h0 > 1.6 * (w1 - w0)) {
      rotated = true;
      o = { ...o, x: o.y.slice(), y: o.x.map((v) => -v), corners: o.corners };   // nord vers la gauche
    }
  }
  // taille réelle à l'écran (écran haute densité)
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = cv.clientWidth || 340, H = cv.clientHeight || 300;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  // fond : la couleur du sol du circuit, assombrie
  const th = { ...DEFAULT_THEME, ...(c.theme || {}) };
  g.fillStyle = th.ground; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(10,12,16,0.55)"; g.fillRect(0, 0, W, H);

  // mise à l'échelle
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < o.N; i++) { x0 = Math.min(x0, o.x[i]); x1 = Math.max(x1, o.x[i]); y0 = Math.min(y0, o.y[i]); y1 = Math.max(y1, o.y[i]); }
  const pad = 30, s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
  const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 - y0 * s;
  const P = (i) => [ox + o.x[(i + o.N) % o.N] * s, oy + o.y[(i + o.N) % o.N] * s];
  const path = new Path2D();
  for (let i = 0; i < o.N; i++) { const [a, b] = P(i); if (i) path.lineTo(a, b); else path.moveTo(a, b); }
  path.closePath();

  g.lineJoin = "round"; g.lineCap = "round";
  g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 11; g.save(); g.translate(2, 3); g.stroke(path); g.restore();   // ombre
  g.strokeStyle = "#e9ecef"; g.lineWidth = 9; g.stroke(path);                // bordure
  g.strokeStyle = "#2b2e34"; g.lineWidth = 6; g.stroke(path);                // asphalte

  // zones DRS
  g.strokeStyle = "#39d97a"; g.lineWidth = 2.2;
  for (const [a, b] of o.drs) {
    g.beginPath();
    for (let i = a; i <= b; i++) { const [u, v] = P(i); if (i === a) g.moveTo(u, v); else g.lineTo(u, v); }
    g.stroke();
  }

  // ligne de départ (damier) et flèche du sens de course
  const [sx, sy] = P(0), [tx, ty] = P(2), ang = Math.atan2(ty - sy, tx - sx);
  g.save(); g.translate(sx, sy); g.rotate(ang);
  for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) { g.fillStyle = (r + q) % 2 ? "#111" : "#fff"; g.fillRect(-3 + r * 3, -6 + q * 3, 3, 3); }
  g.restore();
  const ai = Math.round(o.N * 0.035), [ax, ay] = P(ai), [bx, by] = P(ai + 2), aa = Math.atan2(by - ay, bx - ax);
  g.save(); g.translate(ax, ay); g.rotate(aa);
  g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(9, 0); g.lineTo(-5, -6); g.lineTo(-5, 6); g.closePath(); g.fill();
  g.restore();

  // noms des virages (à l'extérieur du virage)
  g.font = "bold 10px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const cn of o.corners) {
    const [cx, cy] = P(cn.i), [qx, qy] = P(cn.i + 1), [rx, ry] = P(cn.i - 1);
    let nx = -(qy - ry), ny = qx - rx;
    const l = Math.hypot(nx, ny) || 1;
    nx = nx / l * -cn.turn; ny = ny / l * -cn.turn;
    const lx = cx + nx * 16, ly = cy + ny * 16;
    g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,0.75)"; g.strokeText(cn.name, lx, ly);
    g.fillStyle = "rgba(255,255,255,0.9)"; g.fillText(cn.name, lx, ly);
  }

  // informations
  const info = document.querySelector("#previewInfo");
  if (info) {
    info.textContent = "";
    const name = document.createElement("b"); name.textContent = c.name;
    const meta = document.createElement("span");
    meta.textContent = `${c.length} · ${o.clockwise ? L("clockwise", "sens horaire") : L("anticlockwise", "sens anti-horaire")} · ${disciplineOf(c) === "drift" ? [L("easy", "facile"), L("medium", "moyen"), L("hard", "difficile")][(c.level || 1) - 1] : o.drs.length ? L("DRS zones in green", "zones DRS en vert") : L("no DRS", "pas de DRS")}${rotated ? L(" · rotated view (north to the left)", " · vue tournée (nord à gauche)") : ""}`;
    info.append(name, meta);
  }
}
window.addEventListener("resize", () => { const m = document.querySelector("#menu"); if (m && !m.hidden) drawCircuitPreview(); });
