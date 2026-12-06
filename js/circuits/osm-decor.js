"use strict";

/* =========================================================
   Décor commun des circuits « à la campagne » construits depuis OpenStreetMap
   (Paul Ricard, Barcelone, Nürburgring, Le Mans Bugatti) : les vraies formes du fichier <id>-data.js,
   placées par rapport à la ligne de départ (mètres -> px).
   Données attendues (toutes facultatives) :
     water, wood, scrub, grass, farm, vine, urban, plaza, parking, pitch, apron : polygones [x0, y0, x1, y1, ...]
     trees : arbres isolés [x0, y0, x1, y1, ...] · runway, taxiway : [largeur m, x0, y0, ...] (aérodrome)
     roads, paths, bridges, raceway, kart : [largeur m, x0, y0, ...] · rail, treerow : lignes
     building, halls, grand : [étages, x0, y0, ...] · names : [texte, x, y, taille m]
   Les ponts (passerelles, routes au-dessus de la piste) sont dessinés AU-DESSUS des voitures.
   opt : couleurs (ground, wood, grass, farm[], vine, scrub, roofs[], trees[], labels), conifers (sapins),
         pines (pins parasols), scatter (densité des arbres isolés), stripes (dégagements rayés bleu/rouge).
   ========================================================= */
const OsmDecor = (function () {
  const W0 = (arr, from) => { const x0 = track.x[0], y0 = track.y[0], out = []; for (let i = from || 0; i + 1 < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
  const pathOf = (pts, close) => { const p = new Path2D(); pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); if (close) p.closePath(); return p; };
  const boxOf = (pts, m) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m]; };

  function attach(C, getData, seed, opt) {
    const o = Object.assign({
      wood: "#3f6f32", woodEdge: "#36602b", grass: "#86ad5a", scrub: "#8a9a5a", vine: "#9aa565", vineRow: "rgba(60,80,30,0.45)",
      farm: ["#b9a967", "#a7b26a", "#c8b878", "#8fa45c"], urban: "rgba(150,145,135,0.22)", plaza: "#cfc8b8",
      roofs: ["#b4523d", "#c2654a", "#8d939a", "#d8d3c8", "#a9adb3", "#e2ddd2"], trees: ["#355f28", "#41702f", "#4d7d36"],
      labels: "rgba(40,45,35,0.55)", scatter: 0.025, conifers: false, pines: false
    }, opt || {});

    // ---- ponts : au-dessus des voitures ----
    let cache = null;
    C.isUnder = () => true;
    C.drawOverlay = function (g, vx0, vy0, vx1, vy1) {
      const D = getData();
      if (!track || !D || !D.bridges || !D.bridges.length) return;
      if (!cache || cache.track !== track) {
        cache = { track, decks: [] };
        for (const b of D.bridges) { const pts = W0(b, 1); if (pts.length < 2) continue; cache.decks.push({ path: pathOf(pts), w: Math.max(12, b[0] * PX_PER_M), foot: b[0] <= 5, box: boxOf(pts, 80) }); }
      }
      const vis = cache.decks.filter((d) => !(d.box[2] < vx0 || d.box[0] > vx1 || d.box[3] < vy0 || d.box[1] > vy1));
      if (!vis.length) return;
      g.save(); g.lineJoin = "round"; g.lineCap = "butt";
      for (const d of vis) { g.save(); g.translate(9, 12); g.strokeStyle = "rgba(0,0,0,0.32)"; g.lineWidth = d.w + 6; g.stroke(d.path); g.restore(); }
      for (const d of vis) { g.strokeStyle = d.foot ? "#d9dcdf" : "#8a8c90"; g.lineWidth = d.w + 6; g.stroke(d.path); }
      for (const d of vis) { g.strokeStyle = d.foot ? "#b0b5bb" : "#5a5d62"; g.lineWidth = d.w; g.stroke(d.path); }
      g.restore();
    };

    DecorKit.attach(C, seed, (k) => {
      const D = getData(); if (!D) return;
      const rnd = k.rnd, W = W0;
      const hit = document.createElement("canvas").getContext("2d");
      const woods = new Path2D(), green = new Path2D(), blocked = new Path2D();
      const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
      const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
      const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
      const L = (key) => D[key] || [];

      // ---- 1) Sol : champs, vignes, garrigue, pelouses, zones bâties ----
      for (const r of L("urban")) { const pts = W(r); if (near(pts)) k.poly("urban", pts); }
      for (const r of L("farm")) {
        const pts = W(r); if (!near(pts)) continue;
        k.poly("farm" + Math.floor(rnd() * o.farm.length), pts); k.poly("hedge", pts);
        const c = k.center(pts), a = rnd() * Math.PI, R = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        const clip = pathOf(pts, true);
        for (let s = -R; s < R; s += 9) {                                   // sillons
          const x0 = c[0] - Math.sin(a) * s - Math.cos(a) * R, y0 = c[1] + Math.cos(a) * s - Math.sin(a) * R;
          const x1 = x0 + Math.cos(a) * 2 * R, y1 = y0 + Math.sin(a) * 2 * R;
          const seg = []; for (let t = 0; t <= 1; t += 0.05) { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (hit.isPointInPath(clip, x, y)) seg.push([x, y]); else if (seg.length > 1) { k.line("rows", seg.splice(0), 4); } else seg.length = 0; }
          if (seg.length > 1) k.line("rows", seg, 4);
        }
      }
      for (const r of L("vine")) {
        const pts = W(r); if (!near(pts)) continue;
        k.poly("vine", pts); addPath(blocked, pts);
        const c = k.center(pts), a = rnd() * Math.PI, R = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))), clip = pathOf(pts, true);
        for (let s = -R; s < R; s += 7) {
          const seg = [];
          for (let t = -R; t <= R; t += R / 12) { const x = c[0] - Math.sin(a) * s + Math.cos(a) * t, y = c[1] + Math.cos(a) * s + Math.sin(a) * t; if (hit.isPointInPath(clip, x, y)) seg.push([x, y]); else if (seg.length > 1) k.line("vineRow", seg.splice(0), 4); else seg.length = 0; }
          if (seg.length > 1) k.line("vineRow", seg, 4);
        }
      }
      for (const r of L("grass")) { const pts = W(r); if (!near(pts)) continue; k.poly("grass", pts); addPath(green, pts); }
      for (const r of L("scrub")) { const pts = W(r); if (!near(pts)) continue; k.poly("scrub", pts); addPath(green, pts); }
      for (const r of L("plaza")) { const pts = W(r); if (near(pts)) { k.poly("plaza", pts); addPath(blocked, pts); } }
      for (const r of L("pitch")) { const pts = W(r); if (!near(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", k.scale(pts, 0.94)); addPath(blocked, pts); }
      for (const r of L("apron")) { const pts = W(r); if (near(pts)) { k.poly("apron", pts); addPath(blocked, pts); } }
      for (const r of L("wood")) { const pts = W(r); if (!near(pts)) continue; k.poly("woodFloor", pts); addPath(woods, pts); }
      for (const r of L("water")) { const pts = W(r); if (!near(pts)) continue; k.poly("waterEdge", pts); k.poly("water", pts); addPath(blocked, pts); }

      // ---- 2) Autres pistes (tronçons inutilisés, Nordschleife, karting), routes, chemins, voie ferrée ----
      for (const p of L("paths")) for (const run of runs(W(p, 1))) k.line(p[0] >= 4 ? "track4" : "path", run, 14);
      for (const rd of L("roads")) for (const run of runs(W(rd, 1))) {
        const w = rd[0];
        k.line(w >= 18 ? "roadXL" : w >= 12 ? "roadL" : w >= 9 ? "roadM" : w >= 6 ? "roadS" : "roadXS", run, 70);
        if (w >= 12) k.line("laneLine", run, 70);
        for (const p of run) k.claim(p[0], p[1], w * PX_PER_M * 0.5 + 6);
      }
      for (const tw of L("taxiway")) for (const run of runs(W(tw, 1))) { k.line("taxi", run, 70); k.line("taxiLine", run, 70); for (const p of run) k.claim(p[0], p[1], tw[0] * PX_PER_M * 0.5 + 6); }
      for (const rw of L("runway")) for (const run of runs(W(rw, 1))) { k.line("runwayEdge", run, 140); k.line("runway", run, 140); k.line("runwayMid", run, 140); for (const p of run) k.claim(p[0], p[1], rw[0] * PX_PER_M * 0.5 + 10); }
      for (const rl of L("rail")) for (const run of runs(W(rl))) { k.line("railBed", run, 20); k.line("rail", run, 20); }
      for (const set of ["raceway", "kart"]) for (const rw of L(set)) for (const run of runs(W(rw, 1))) {
        k.line(set === "kart" ? "kartEdge" : "oldEdge", run, 60); k.line(set === "kart" ? "kart" : "old", run, 60);
        for (const p of run) k.claim(p[0], p[1], rw[0] * PX_PER_M * 0.5 + 8);
      }

      // ---- 3) Parkings (voitures garées) ----
      for (const r of L("parking")) {
        const pts = W(r); if (!near(pts)) continue;
        k.poly("lot", pts); k.poly("lotLines", pts); addPath(blocked, pts);
        const pp = pathOf(pts, true), c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        const ang = rnd() * Math.PI;
        for (let q = 0; q < Rr * 0.45; q++) {
          const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
          if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, ang, 9, 4.5));
        }
      }

      // ---- 4) Bâtiments, halls, tribunes ----
      const shadow = (pts, lv) => { const off = Math.min(36, 2 + lv * 1.6); k.poly("bSh", k.shift(pts, off * 0.75, off)); };
      for (const r of L("halls")) { const lv = r[0], pts = W(r, 1); if (!near(pts)) continue; shadow(pts, lv); k.poly("hallRoof", pts); k.poly("hallRibs", k.scale(pts, 0.9)); k.poly("bEdge", pts); addPath(blocked, pts); }
      for (const r of L("building")) {
        const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
        shadow(pts, lv); k.poly("roof" + Math.floor(rnd() * o.roofs.length), pts);
        if (lv > 4) k.poly("roofHi", k.scale(pts, 0.7));
        k.poly("bEdge", pts); addPath(blocked, pts);
      }
      for (const r of L("grand")) {
        const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
        shadow(pts, lv + 2); k.poly("grandSeats", pts); k.poly("grandRows", k.scale(pts, 0.95)); k.poly("canopy", k.scale(pts, 0.8)); k.poly("canopyEdge", k.scale(pts, 0.8)); addPath(blocked, pts);
      }
      const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

      // ---- 5) Arbres : forêts bien remplies, haies, garrigue clairsemée, arbres isolés ----
      const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || (l.dist > track.e3[l.i] + 12 && !(track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 150)); };
      const tree = (x, y, r, kind) => {
        if (kind === "fir") { k.fir(x, y, r); k.claim(x, y, r * 0.7); return; }
        if (kind === "pine") {                                               // pin parasol : couronne large et plate
          k.circle("treeSh", x + r * 0.55, y + r * 0.7, r * 1.05);
          k.circle("pine" + Math.floor(rnd() * 2), x, y, r * 1.05);
          k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.5);
          k.claim(x, y, r * 0.8); return;
        }
        k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
        k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
        if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
        k.claim(x, y, r * 0.8);
      };
      const pick = () => (o.conifers && rnd() < 0.7 ? "fir" : o.pines && rnd() < 0.6 ? "pine" : "leaf");
      for (const tr of L("treerow")) for (const run of runs(W(tr))) {
        for (let q = 0; q + 1 < run.length; q++) {
          const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 22));
          for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 6)) tree(x, y, 9 + rnd() * 4, pick()); }
        }
      }
      const T = L("trees");                                                   // arbres isolés relevés un par un
      for (let q = 0; q + 1 < T.length; q += 2) {
        const x = track.x[0] + T[q] * PX_PER_M, y = track.y[0] + T[q + 1] * PX_PER_M;
        if (!k.reachable(x, y, 6) || !roomy(x, y) || isBlocked(x, y)) continue;
        const r = 9 + rnd() * 6; if (k.clear(x, y, r * 0.6)) tree(x, y, r, pick());
      }
      const STEP = 18;
      for (let gx = 0; gx < track.W; gx += STEP) {
        for (let gy = 0; gy < track.H; gy += STEP) {
          const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
          if (!k.reachable(x, y, 6)) continue;
          const inWood = hit.isPointInPath(woods, x, y), inGreen = !inWood && hit.isPointInPath(green, x, y);
          if (rnd() > (inWood ? 0.85 : inGreen ? o.scatter * 2 : o.scatter)) continue;
          if (isBlocked(x, y) || !roomy(x, y) || (!inWood && !k.free(x, y, 30))) continue;
          const r = 8 + rnd() * 7;
          if (!k.clear(x, y, r * 0.75)) continue;
          tree(x, y, r, pick());
        }
      }

      // ---- 6) Noms (jamais sur la piste : écartés du tracé jusqu'à trouver de la place) ----
      for (const [t, nx, ny, sz] of L("names")) {
        let x = track.x[0] + nx * PX_PER_M, y = track.y[0] + ny * PX_PER_M;
        if (!k.reachable(x, y, 0)) continue;
        const size = Math.max(16, Math.min(40, sz * PX_PER_M / Math.max(6, t.length) * 0.9));
        const hw = size * 0.33 * t.length;
        const fits = (px, py) => [-1, -0.5, 0, 0.5, 1].every((f) => k.free(px + f * hw, py, size * 0.6));
        const l = k.near(x, y), ux = x - track.x[l.i], uy = y - track.y[l.i], ul = Math.hypot(ux, uy) || 1;
        let ok = false;
        for (let step = 0; step <= 40 && !ok; step++) { const px = x + ux / ul * step * 8, py = y + uy / ul * step * 8; if (fits(px, py)) { x = px; y = py; ok = true; } }
        if (ok) k.label(x, y, 0, t, size, o.labels, true);
      }
      k.boards(13, 4);
    }, [
      { n: "urban", fill: o.urban },
      ...o.farm.map((c, q) => ({ n: "farm" + q, fill: c })),
      { n: "rows", stroke: "rgba(60,50,25,0.13)", w: 2.2, cap: "butt" },
      { n: "hedge", stroke: "rgba(60,90,40,0.55)", w: 3 },
      { n: "vine", fill: o.vine },
      { n: "vineRow", stroke: o.vineRow, w: 3.2, cap: "round" },
      { n: "grass", fill: o.grass },
      { n: "scrub", fill: o.scrub },
      { n: "plaza", fill: o.plaza },
      { n: "pitch", fill: "#5aa040" },
      { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
      { n: "apron", fill: "#a9abae" },
      { n: "woodFloor", fill: o.wood, stroke: o.woodEdge, w: 3 },
      { n: "waterEdge", stroke: "#b9ad84", w: 6 },
      { n: "water", fill: "#3f86a8" },
      { n: "path", stroke: "#d9cfb6", w: 7 },
      { n: "track4", stroke: "#c9bb98", w: 12 },
      { n: "roadXS", stroke: "#77797d", w: 16 },
      { n: "roadS", stroke: "#6d7075", w: 24 },
      { n: "roadM", stroke: "#64676b", w: 34 },
      { n: "roadL", stroke: "#5c5f64", w: 46 },
      { n: "roadXL", stroke: "#56595e", w: 66 },
      { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
      { n: "taxi", stroke: "#8e9196", w: 54 },
      { n: "taxiLine", stroke: "#e5c233", w: 2, cap: "butt" },
      { n: "runwayEdge", stroke: "#b9bcc0", w: 118 },
      { n: "runway", stroke: "#5b5e63", w: 108 },
      { n: "runwayMid", stroke: "rgba(255,255,255,0.85)", w: 3, dash: [40, 30], cap: "butt" },
      { n: "railBed", stroke: "#8b8174", w: 14 },
      { n: "rail", stroke: "#4b4540", w: 6, dash: [2, 5], cap: "butt" },
      { n: "oldEdge", stroke: "#e9ecef", w: 48 },
      { n: "old", stroke: "#4c4f55", w: 42 },
      { n: "kartEdge", stroke: "#e2e2e2", w: 30 },
      { n: "kart", stroke: "#55585e", w: 26 },
      { n: "lot", fill: "#7e8084" },
      { n: "lotLines", stroke: "rgba(255,255,255,0.35)", w: 1.5 },
      ...["#c0392b", "#f2f2f4", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
      { n: "bSh", fill: "rgba(0,0,0,0.24)" },
      { n: "hallRoof", fill: "#e4e2dc" },
      { n: "hallRibs", stroke: "rgba(110,105,95,0.3)", w: 2 },
      ...o.roofs.map((c, q) => ({ n: "roof" + q, fill: c })),
      { n: "roofHi", fill: "rgba(255,255,255,0.14)" },
      { n: "bEdge", stroke: "rgba(30,35,40,0.45)", w: 1 },
      { n: "grandSeats", fill: "#9aa3ad" },
      { n: "grandRows", stroke: "rgba(40,45,55,0.5)", w: 2, dash: [3, 5] },
      { n: "canopy", fill: "rgba(245,246,248,0.92)" },
      { n: "canopyEdge", stroke: "#b8bec5", w: 2 },
      { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
      ...o.trees.map((c, q) => ({ n: "tree" + q, fill: c })),
      ...["#4f7a3a", "#5d8a44"].map((c, q) => ({ n: "pine" + q, fill: c })),
      { n: "treeHi", fill: "rgba(255,255,255,0.08)" },
      { n: "firSh", fill: "rgba(0,0,0,0.26)" },
      ...["#264d2a", "#2e5a31", "#356638"].map((c, q) => ({ n: "fir" + q, fill: c })),
      ...["#d62828", "#f2f2f2", "#2c6fb7", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
    ]);
  }
  return { attach };
})();
