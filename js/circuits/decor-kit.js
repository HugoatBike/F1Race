"use strict";

/* =========================================================
   Boîte à outils pour les décors de circuit (Silverstone, Spa, Austin…)
   Le décor est calculé une seule fois (prepareDecor) et rangé par morceau de carte (CH x CH px),
   puis dessiné par calques dans chaque morceau (decorBefore = sous la piste, decorAfter = par-dessus).
   Chaque élément est un Path2D nommé (ex. "roof0", "tree1") : un circuit déclare l'ordre et le style
   des calques, la boîte à outils s'occupe du placement (sans toucher la piste ni se chevaucher).
   ========================================================= */
const DecorKit = (function () {
  const key = (cx, cy) => cx * 1000 + cy;
  const chunkOf = (g) => { const t = g.getTransform(); return [Math.round((1 - t.e) / CH), Math.round((1 - t.f) / CH)]; };

  function make(P, seed) {
    const N = track.N, X = track.x, Y = track.y, NX = track.nx, NY = track.ny, TX = track.tx, TY = track.ty, E3 = track.e3;
    const B = new Map();
    const hit = document.createElement("canvas").getContext("2d");
    const k = { B, P, rnd: mulberry(seed), labels: [], used: new Map() };
    const rnd = k.rnd;

    /* ---------- rangement par morceau ---------- */
    k.into = function (x0, y0, x1, y1, fn) {
      for (let cx = Math.floor((x0 - 4) / CH); cx <= Math.floor((x1 + 4) / CH); cx++) {
        for (let cy = Math.floor((y0 - 4) / CH); cy <= Math.floor((y1 + 4) / CH); cy++) {
          const kk = key(cx, cy);
          let b = B.get(kk);
          if (!b) { b = new Map(); B.set(kk, b); }
          fn((name) => { let p = b.get(name); if (!p) { p = new Path2D(); b.set(name, p); } return p; });
        }
      }
    };
    const bbox = (pts, pad) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
    };
    k.poly = function (name, pts) {
      const [a, b, c, d] = bbox(pts, 2);
      k.into(a, b, c, d, (get) => { const p = get(name); p.moveTo(pts[0][0], pts[0][1]); for (let q = 1; q < pts.length; q++) p.lineTo(pts[q][0], pts[q][1]); p.closePath(); });
    };
    k.line = function (name, pts, pad) {            // polyligne (à tracer en "stroke")
      const [a, b, c, d] = bbox(pts, pad || 4);
      k.into(a, b, c, d, (get) => { const p = get(name); p.moveTo(pts[0][0], pts[0][1]); for (let q = 1; q < pts.length; q++) p.lineTo(pts[q][0], pts[q][1]); });
    };
    k.circle = function (name, x, y, r) { k.into(x - r, y - r, x + r, y + r, (get) => { const p = get(name); p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.2832); }); };
    k.ellipse = function (name, x, y, rx, ry, a) {
      const R = Math.max(rx, ry);
      k.into(x - R, y - R, x + R, y + R, (get) => { const p = get(name); p.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * rx); p.ellipse(x, y, rx, ry, a, 0, 6.2832); });
    };
    k.label = function (x, y, a, t, size, col, after) { k.labels.push({ x, y, a, t, size, col, after: !!after }); };

    /* ---------- géométrie ---------- */
    k.at = (i, sg, o) => [X[i] + NX[i] * sg * o, Y[i] + NY[i] * sg * o];
    k.idxS = (sv) => { let best = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = Math.abs(track.sRel[i] - sv); if (d < bd) { bd = d; best = i; } } return best; };
    k.corner = (name) => track.corners.find((c) => c.name === name);
    k.oRect = (cx, cy, ang, len, dep) => {               // rectangle centré, orienté
      const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
      const Q = (u, v) => [cx + ux * u + vx * v, cy + uy * u + vy * v];
      return [Q(-len / 2, -dep / 2), Q(len / 2, -dep / 2), Q(len / 2, dep / 2), Q(-len / 2, dep / 2)];
    };
    k.tRect = (i, sg, along, o0, len, dep) => {         // rectangle aligné sur la piste (o0 = distance au centre)
      const nx = NX[i] * sg, ny = NY[i] * sg, bx = X[i] + TX[i] * along, by = Y[i] + TY[i] * along;
      const Q = (u, v) => [bx + TX[i] * u + nx * v, by + TY[i] * u + ny * v];
      return [Q(-len / 2, o0), Q(len / 2, o0), Q(len / 2, o0 + dep), Q(-len / 2, o0 + dep)];
    };
    k.blob = (cx, cy, R, n, irr, sy) => {                // forme arrondie irrégulière (lac, bosquet, colline)
      const pts = [], ph = rnd() * 6.28;
      for (let q = 0; q < n; q++) {
        const a = q / n * 6.2832, r = R * (1 + irr * (Math.sin(a * 2 + ph) * 0.5 + (rnd() - 0.5) * 0.6));
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * (sy || 1)]);
      }
      return pts;
    };
    k.center = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
    k.shift = (pts, dx, dy) => pts.map((p) => [p[0] + dx, p[1] + dy]);
    k.scale = (pts, f) => { const [cx, cy] = k.center(pts); return pts.map((p) => [cx + (p[0] - cx) * f, cy + (p[1] - cy) * f]); };

    /* ---------- distance à la piste (recherche large, contrairement à locate qui s'arrête à ~128 px) ---------- */
    const GC = 256, G = new Map();
    for (let i = 0; i < N; i += 2) {
      const gk = Math.floor(X[i] / GC) * 4096 + Math.floor(Y[i] / GC);
      let a = G.get(gk); if (!a) { a = []; G.set(gk, a); } a.push(i);
    }
    k.near = function (x, y) {
      const gx = Math.floor(x / GC), gy = Math.floor(y / GC);
      let best = -1, bd = 1e18;
      for (let r = 0; r <= 6; r++) {
        for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {
          if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue;
          const arr = G.get((gx + a) * 4096 + gy + b);
          if (arr) for (const i of arr) { const d2 = (x - X[i]) ** 2 + (y - Y[i]) ** 2; if (d2 < bd) { bd = d2; best = i; } }
        }
        if (best >= 0 && Math.sqrt(bd) < r * GC) break;
      }
      if (best < 0) return { i: -1, dist: 1e9, d: 0 };
      return { i: best, dist: Math.sqrt(bd), d: (x - X[best]) * NX[best] + (y - Y[best]) * NY[best] };
    };
    // le moteur ne dessine que les morceaux proches de la piste (track-render.js : chunkNearTrack) :
    // au-delà de cette distance, un élément serait coupé net au bord d'un morceau
    k.reach = CH * 0.72 + 290 + (circuit.chunkReach || 0) - 190;
    k.reachable = (x, y, ext) => k.near(x, y).dist + (ext || 0) <= k.reach;

    /* ---------- place libre ? ---------- */
    k.inWorld = (x, y, m) => x > (m || 0) && y > (m || 0) && x < track.W - (m || 0) && y < track.H - (m || 0);
    k.free = function (x, y, m) {                        // loin de la piste (m px au-delà du mur), hors des stands, dans la zone dessinée
      if (!k.inWorld(x, y, 10)) return false;
      const l = k.near(x, y);
      if (l.i < 0 || l.dist > k.reach) return false;
      if (l.dist < E3[l.i] + m) return false;
      if (track.pitIdx[l.i] && l.d > 0 && l.dist < E3[l.i] + Math.max(m, 150)) return false;      // voie + bâtiment des stands
      return true;
    };
    const hk = (x, y) => Math.floor(x / 100) * 100000 + Math.floor(y / 100);
    k.clear = function (x, y, r) {
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
        const arr = k.used.get(hk(x + a * 100, y + b * 100));
        if (arr) for (const u of arr) if (Math.hypot(u[0] - x, u[1] - y) < u[2] + r) return false;
      }
      return true;
    };
    k.claim = function (x, y, r) { const h = hk(x, y); let a = k.used.get(h); if (!a) { a = []; k.used.set(h, a); } a.push([x, y, r]); };
    k.areaOK = function (pts, m) {                       // tous les coins, milieux et centre sont libres
      const c = k.center(pts), test = [...pts, c];
      for (let q = 0; q < pts.length; q++) { const p = pts[q], r = pts[(q + 1) % pts.length]; test.push([(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]); }
      if (!test.every((p) => k.free(p[0], p[1], m))) return false;
      const R = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      return k.clear(c[0], c[1], R * 0.85);
    };
    k.take = (pts) => { const c = k.center(pts); k.claim(c[0], c[1], Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) * 0.9); };
    // à l'intérieur de la boucle du circuit ?
    k.inside = (x, y) => hit.isPointInPath(P.centre, x, y);

    /* ---------- éléments composés ---------- */
    // bâtiment : ombre + toit (calque roof) + contour + faîtage
    k.building = function (pts, roof, opt) {
      const o = opt || {};
      k.poly(o.sh || "bSh", k.shift(pts, 6, 8));
      k.poly(roof, pts);
      k.poly(o.edge || "bEdge", pts);
      if (o.ridge !== false) {
        const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const long = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) >= Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
        k.line(o.ridgeName || "bRidge", long ? [m(pts[0], pts[3]), m(pts[1], pts[2])] : [m(pts[0], pts[1]), m(pts[3], pts[2])]);
      }
    };
    // parking : asphalte, lignes, voitures garées (calques car0..carN)
    k.parking = function (cx, cy, ang, len, dep, nCol, fill) {
      const pts = k.oRect(cx, cy, ang, len, dep);
      k.poly("lot", pts);
      const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
      const rows = Math.max(1, Math.floor(dep / 30));
      for (let r = 0; r < rows; r++) {
        const v = -dep / 2 + 15 + r * 30;
        k.line("lotLine", [[cx - ux * (len / 2 - 6) + vx * v, cy - uy * (len / 2 - 6) + vy * v], [cx + ux * (len / 2 - 6) + vx * v, cy + uy * (len / 2 - 6) + vy * v]]);
        for (let u = -len / 2 + 8; u < len / 2 - 8; u += 9) {
          for (const side of [-1, 1]) {
            if (rnd() > (fill || 0.7)) continue;
            const px = cx + ux * u + vx * (v + side * 7), py = cy + uy * u + vy * (v + side * 7);
            k.poly("car" + Math.floor(rnd() * nCol), k.oRect(px, py, ang + 1.5708, 9, 4.5));
          }
        }
      }
      return pts;
    };
    // camping : herbe tondue, tentes et caravanes colorées (calques tent0..N, van)
    k.camp = function (cx, cy, ang, len, dep, nCol) {
      const pts = k.oRect(cx, cy, ang, len, dep);
      k.poly("campGround", pts);
      const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
      for (let u = -len / 2 + 10; u < len / 2 - 10; u += 13 + rnd() * 8) {
        for (let v = -dep / 2 + 10; v < dep / 2 - 10; v += 14 + rnd() * 8) {
          if (rnd() < 0.25) continue;
          const px = cx + ux * u + vx * v + (rnd() - 0.5) * 4, py = cy + uy * u + vy * v + (rnd() - 0.5) * 4;
          if (rnd() < 0.25) k.poly("van", k.oRect(px, py, ang + (rnd() - 0.5) * 0.3, 12, 6));
          else {
            const s = 4 + rnd() * 3, a = ang + rnd() * 6.28;
            const tri = [0, 1, 2].map((q) => [px + Math.cos(a + q * 2.094) * s, py + Math.sin(a + q * 2.094) * s]);
            k.poly("tent" + Math.floor(rnd() * nCol), tri);
          }
        }
      }
      return pts;
    };
    // bosquet : arbres ronds avec ombre (calques treeSh, tree0..2)
    k.clump = function (cx, cy, R, n, m, prefix) {
      const pre = prefix || "tree";
      for (let q = 0; q < n; q++) {
        const a = rnd() * 6.2832, d = Math.sqrt(rnd()) * R;
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
        if (!k.free(x, y, m) || !k.clear(x, y, 4)) continue;
        const r = 7 + rnd() * 9;
        k.circle(pre + "Sh", x + r * 0.5, y + r * 0.6, r);
        k.circle(pre + Math.floor(rnd() * 3), x, y, r);
        if (rnd() < 0.5) k.circle(pre + "Hi", x - r * 0.3, y - r * 0.3, r * 0.45);
      }
    };
    // conifère vu de dessus : étoile sombre (calques firSh, fir0..2)
    k.fir = function (x, y, r) {
      const pts = [];
      for (let q = 0; q < 14; q++) { const a = q / 14 * 6.2832, rr = q % 2 ? r * 0.55 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      k.poly("firSh", k.shift(pts, r * 0.5, r * 0.7));
      k.poly("fir" + Math.floor(rnd() * 3), pts);
    };
    // panneaux publicitaires le long des lignes droites (calques board0..3), hors tribunes et stands
    k.boards = function (step, nCol) {
      for (let i = 0; i < N; i += step) {
        if (track.cf[i] > 0.02) continue;
        const r = track.sRel[i];
        for (const sg of [1, -1]) {
          if (sg !== PIT_SIDE && r > -520 && r < 520) continue;                                            // côté tribunes
          if (sg === PIT_SIDE && r > Math.min(-700, PIT_S0 - 80) && r < Math.max(760, PIT_S1 + 60)) continue;   // côté stands
          const o = E3[i] + 9, L = 34;
          const pts = k.tRect(i, sg, 0, o, L, 4);
          k.poly("board" + ((i / step | 0) % nCol), pts);
        }
      }
    };
    // chemin sinueux (rivière, route) : suit une direction avec des méandres, s'arrête au bord du monde
    k.meander = function (x, y, ang, len, step, wiggle) {
      const pts = [[x, y]];
      let a = ang, d = 0;
      while (d < len) {
        a += (rnd() - 0.5) * wiggle;
        x += Math.cos(a) * step; y += Math.sin(a) * step; d += step;
        if (!k.inWorld(x, y, -200) || !k.reachable(x, y, 10)) break;
        pts.push([x, y]);
      }
      return pts;
    };
    return k;
  }

  // Dessine les calques d'un morceau. layers : [{ n: nom, fill?, stroke?, w?, cap?, dash?, after?, alpha? }]
  function draw(k, g, layers, after) {
    if (!k) return;
    const [cx, cy] = chunkOf(g);
    const b = k.B.get(key(cx, cy));
    if (b) {
      g.save();
      g.lineJoin = "round";
      for (const L of layers) {
        if (!!L.after !== after) continue;
        const p = b.get(L.n);
        if (!p) continue;
        if (L.inside) { g.save(); g.clip(k.P.centre); }                 // limité à l'intérieur de la boucle du circuit
        if (L.fill) { g.fillStyle = L.fill; g.fill(p, L.rule || "nonzero"); }
        if (L.stroke) {
          g.strokeStyle = L.stroke; g.lineWidth = L.w || 1; g.lineCap = L.cap || "round";
          g.setLineDash(L.dash || []);
          g.stroke(p);
          g.setLineDash([]);
        }
        if (L.inside) g.restore();
      }
      g.restore();
    }
    for (const lb of k.labels) {
      if (lb.after !== after) continue;
      if (Math.abs(lb.x - (cx * CH + CH / 2)) > CH / 2 + lb.size * lb.t.length * 0.35 + 40) continue;
      if (Math.abs(lb.y - (cy * CH + CH / 2)) > CH / 2 + lb.size * lb.t.length * 0.35 + 40) continue;
      g.save(); g.translate(lb.x, lb.y); g.rotate(lb.a);
      g.font = `bold ${lb.size}px Arial`; g.textAlign = "center"; g.fillStyle = lb.col;
      g.fillText(lb.t, 0, lb.size * 0.35);
      g.restore();
    }
  }

  // Branche un décor sur un circuit : build(k) remplit le décor, layers décrit le dessin
  function attach(C, seed, build, layers) {
    let K = null;
    C.prepareDecor = function (P) { K = make(P, seed); build(K); };
    C.decorBefore = function (g) { draw(K, g, layers, false); };
    C.decorAfter = function (g, P) { draw(K, g, layers, true); if (C.decorTop) C.decorTop(g, P, K); };
  }

  return { make, draw, attach };
})();
