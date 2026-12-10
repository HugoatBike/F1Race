"use strict";

/* =========================================================
   Rendu (caméra qui suit la voiture, écran partagé à 2 joueurs,
   nuit, pluie, effets, minimap, feux de départ)
   ========================================================= */
function drawCar(player, alpha) {
  const img = player.sprite || player.img;
  if (!img || !img.width || player.gone) return;
  const x = player.px + (player.x - player.px) * alpha;
  const y = player.py + (player.y - player.py) * alpha;
  const a = player.pa + (player.angle - player.pa) * alpha;
  const fade = fadeOf(player);                       // voiture arrivée qui s'efface

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(x, y);
  ctx.rotate(a);
  const w = CAR_LENGTH;
  const h = img.height * (CAR_LENGTH / img.width);
  ctx.fillStyle = "rgba(0,0,0,0.28)";               // ombre
  ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w, h);
  if (DRIFT) drawDriftWheels(player, w, h);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();

  // nom au-dessus de la voiture (pas de « P1 » / « P2 » : 1 joueur, 2 joueurs, chrono)
  if (player.human && /^P[12]$/.test(player.name)) return;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = player.color;
  ctx.font = player.human ? "bold 11px Arial" : "bold 9px Arial";
  ctx.textAlign = "center";
  ctx.translate(x, y);
  ctx.rotate(-camRot);                               // le nom reste à l'endroit quand la caméra tourne
  ctx.fillText(player.name, 0, -14);
  ctx.restore();
}
let camRot = 0;                                      // rotation de la caméra de la vue en cours de dessin

// Sur la grille pendant les feux : ta voiture fait des appels de phares (avant blancs, arrière rouges)
// (en écran partagé : seulement la voiture rouge à gauche, la bleue à droite)
function drawGridMarker(player, alpha) {
  const ph = performance.now() % 900;                             // double flash : 0-110 ms et 220-330 ms, puis pause
  if (!(ph < 110 || (ph > 220 && ph < 330))) return;
  const img = player.sprite || player.img;
  const x = player.px + (player.x - player.px) * alpha;
  const y = player.py + (player.y - player.py) * alpha;
  const a = player.pa + (player.angle - player.pa) * alpha;
  const w = CAR_LENGTH, h = img && img.width ? img.height * (CAR_LENGTH / img.width) : CAR_LENGTH * 0.46;
  const glow = (lx, ly, r, c0, c1) => {
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
    g.addColorStop(0, c0); g.addColorStop(0.35, c1); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, r, 0, 2 * Math.PI); ctx.fill();
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.globalCompositeOperation = "lighter";
  for (const s of [-1, 1]) {
    glow(w * 0.5, s * h * 0.28, 9, "rgba(255,255,240,1)", "rgba(255,245,200,0.55)");      // phares avant
    glow(-w * 0.5, s * h * 0.22, 7, "rgba(255,60,50,1)", "rgba(255,30,30,0.5)");          // feux arrière
  }
  ctx.restore();
}

// Livrée d'un bot : on teinte la voiture de base avec la couleur du pilote
function makeLivery(img, color) {
  if (DRIFT) return driftSprite(color);
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = 0.6;
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

// Emplacement de chaque pilote humain (il clignote quand les pneus sont usés)
function drawPitBays() {
  if (!OPT.tyres) return;
  for (const h of humans) {
    const b = track.bays[h.bay];
    if (!b) continue;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.globalAlpha = h.wear > 0.6 ? 0.25 + 0.2 * Math.sin(frameCount * 0.15) : 0.18;
    ctx.fillStyle = h.color;
    ctx.fillRect(-17, -11, 34, 22);
    ctx.restore();
  }
}

// Fantôme de ton meilleur tour (contre-la-montre)
function drawGhost() {
  if (!timeTrial || !ghost.play || !player1) return;
  const k = Math.floor((gameTime - player1.lapStart) / (STEP * 1000)) * 3;
  if (k + 2 >= ghost.play.length) return;
  const img = player1.sprite || player1.img;
  if (!img || !img.width) return;
  const h = img.height * (CAR_LENGTH / img.width);
  ctx.save();
  ctx.translate(ghost.play[k], ghost.play[k + 1]);
  ctx.rotate(ghost.play[k + 2]);
  ctx.globalAlpha = 0.38;
  ctx.drawImage(img, -CAR_LENGTH / 2, -h / 2, CAR_LENGTH, h);
  ctx.restore();
}

function drawSkids(x0, y0, x1, y1) {
  ctx.strokeStyle = "rgba(8,8,8,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const sg of skids) {
    if (sg[0] < x0 || sg[0] > x1 || sg[1] < y0 || sg[1] > y1) continue;
    ctx.moveTo(sg[0], sg[1]);
    ctx.lineTo(sg[2], sg[3]);
  }
  ctx.stroke();
}

function drawParticles() {
  for (const q of particles) {
    if (q.spark) {
      ctx.fillStyle = `rgba(255,200,80,${q.life})`;
      ctx.fillRect(q.x, q.y, 2, 2);
    } else {
      ctx.fillStyle = `rgba(${q.color || "225,225,225"},${q.life * (q.a || 0.35)})`;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Feux arrière (rouges, vifs au freinage) et phares : dessinés APRÈS l'obscurité de la nuit
function drawEmissive(alpha, x0, y0, x1, y1) {
  ctx.globalCompositeOperation = "lighter";
  for (const p of cars) {
    if (p.gone) continue;
    const x = p.px + (p.x - p.px) * alpha, y = p.py + (p.y - p.py) * alpha;
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    const a = p.pa + (p.angle - p.pa) * alpha;
    const cos = Math.cos(a), sin = Math.sin(a);
    const braking = (p.brk > 0.3 && p.velocity > 0.05) || (p.finished && p.velocity > 0.1);
    const base = braking ? 1 : weather !== "day" ? 0.35 : 0;
    for (const sd of [-1, 1]) {
      const bx = -sin * sd * 3.5, by = cos * sd * 3.5;
      if (base > 0) {
        const lx = x - cos * 10 + bx, ly = y - sin * 10 + by;
        const gr = ctx.createRadialGradient(lx, ly, 0, lx, ly, 9);
        gr.addColorStop(0, `rgba(255,60,50,${0.9 * base})`);
        gr.addColorStop(1, "rgba(255,0,0,0)");
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.fill();
      }
      if (weather === "night") {
        const hx = x + cos * 10 + bx, hy = y + sin * 10 + by;
        const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, 8);
        gr.addColorStop(0, "rgba(255,245,200,0.85)");
        gr.addColorStop(1, "rgba(255,240,180,0)");
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(hx, hy, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  if (circuit.drawEmissive) circuit.drawEmissive(ctx, x0, y0, x1, y1);   // lumières propres au circuit (ex. la Sphere à Las Vegas)
  ctx.globalCompositeOperation = "source-over";
}

// Nuit : un calque sombre dans lequel on "perce" la lumière des phares et des lampadaires
function drawNight(v, cam, alpha, shx, shy) {
  if (!v.night) { v.night = document.createElement("canvas"); v.night.width = v.w; v.night.height = v.h; }
  const n = v.night.getContext("2d");
  n.setTransform(1, 0, 0, 1, 0, 0);
  n.globalCompositeOperation = "source-over";
  n.clearRect(0, 0, v.w, v.h);
  n.fillStyle = "rgba(3,6,20,0.84)";
  n.fillRect(0, 0, v.w, v.h);
  n.globalCompositeOperation = "destination-out";
  const { cx, cy, zoom, rot, ax, ay } = cam, rc = Math.cos(rot), rs = Math.sin(rot);
  const toS = (x, y) => { const dx = x - cx, dy = y - cy; return [ax + (dx * rc - dy * rs) * zoom, ay + (dx * rs + dy * rc) * zoom]; };
  for (const L of track.lights) {
    const s = toS(L.x, L.y);
    if (s[0] < -220 || s[0] > v.w + 220 || s[1] < -220 || s[1] > v.h + 220) continue;
    const r = 150 * zoom;
    const g = n.createRadialGradient(s[0], s[1], 0, s[0], s[1], r);
    g.addColorStop(0, "rgba(0,0,0,0.75)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = g;
    n.fillRect(s[0] - r, s[1] - r, 2 * r, 2 * r);
  }
  for (const p of cars) {
    if (p.gone) continue;
    const s = toS(p.px + (p.x - p.px) * alpha, p.py + (p.y - p.py) * alpha);
    if (s[0] < -350 || s[0] > v.w + 350 || s[1] < -350 || s[1] > v.h + 350) continue;
    const a = p.pa + (p.angle - p.pa) * alpha;
    n.save();
    n.translate(s[0], s[1]);
    n.rotate(a + rot);
    const len = 300 * zoom, wid = 110 * zoom;
    const g = n.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = g;
    n.beginPath();
    n.moveTo(6 * zoom, -3 * zoom); n.lineTo(len, -wid); n.lineTo(len, wid); n.lineTo(6 * zoom, 3 * zoom);
    n.closePath(); n.fill();
    const r = 55 * zoom;
    const rg = n.createRadialGradient(0, 0, 0, 0, 0, r);
    rg.addColorStop(0, "rgba(0,0,0,0.9)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = rg;
    n.beginPath(); n.arc(0, 0, r, 0, Math.PI * 2); n.fill();
    n.restore();
  }
  ctx.drawImage(v.night, v.x + shx, v.y + shy);
}

function makeVignette(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.55);
  gr.addColorStop(0, "rgba(0,0,0,0)");
  gr.addColorStop(1, "rgba(0,0,0,0.85)");
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  return c;
}

// Pluie, vignette et lignes de vitesse (en coordonnées écran)
function drawScreenFx(v) {
  const sp = Math.min(1, v.p.velocity / TOP_REF);

  if (weather === "rain") {
    ctx.fillStyle = "rgba(16,26,46,0.20)";
    ctx.fillRect(v.x, v.y, v.w, v.h);
    if (!v.drops) {
      v.drops = [];
      for (let i = 0; i < 140; i++) v.drops.push({ x: Math.random() * v.w, y: Math.random() * v.h, l: 10 + Math.random() * 14, s: 0.7 + Math.random() * 0.6 });
    }
    ctx.strokeStyle = "rgba(205,220,245,0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const d of v.drops) {
      d.y += 1100 * d.s * frameDt;
      d.x -= 260 * d.s * frameDt;
      if (d.y > v.h) { d.y = -20; d.x = Math.random() * (v.w + 200); }
      if (d.x < -20) d.x += v.w + 40;
      ctx.moveTo(v.x + d.x, v.y + d.y);
      ctx.lineTo(v.x + d.x + d.l * 0.24, v.y + d.y - d.l);
    }
    ctx.stroke();
  }

  if (!OPT.fx) return;                                   // vignette et lignes de vitesse = effets visuels
  if (!v.vig) v.vig = makeVignette(v.w, v.h);
  ctx.globalAlpha = Math.min(1, 0.35 + 0.45 * sp * sp + (weather === "night" ? 0.2 : 0));
  ctx.drawImage(v.vig, v.x, v.y);
  ctx.globalAlpha = 1;

  if (sp > 0.6) {
    const t = (sp - 0.6) / 0.4;
    const n = Math.round(18 * t);
    const cxv = v.x + v.w / 2, cyv = v.y + v.h / 2, rx = v.w / 2, ry = v.h / 2;
    ctx.strokeStyle = `rgba(255,255,255,${0.10 + 0.12 * t})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const f1 = 0.6 + Math.random() * 0.3, f2 = f1 + 0.1 + Math.random() * 0.12;
      ctx.moveTo(cxv + Math.cos(ang) * rx * f1, cyv + Math.sin(ang) * ry * f1);
      ctx.lineTo(cxv + Math.cos(ang) * rx * f2, cyv + Math.sin(ang) * ry * f2);
    }
    ctx.stroke();
  }
}

function renderView(v, alpha) {
  const p = v.p;
  const px = p.px + (p.x - p.px) * alpha, py = p.py + (p.y - p.py) * alpha;
  const mode = CAM_MODES[camMode[p === player2 ? 1 : 0]] || CAM_MODES[0];
  let cx, cy, zoom = p.zoom, rot = 0, ax = v.w / 2, ay = v.h / 2, hw, hh;
  if (!mode.rot) {
    // vue carte : nord en haut, la caméra regarde devant la voiture
    cx = px + p.leadX; cy = py + p.leadY;
    hw = v.w / 2 / zoom + 8; hh = v.h / 2 / zoom + 8;
    v.camA = undefined;
  } else {
    // poursuite : caméra souple, comme filmée depuis un véhicule qui suit la voiture
    const a = p.pa + (p.angle - p.pa) * alpha;
    const snap = v.camA === undefined || v.camP !== p || Math.hypot(px - v.camX, py - v.camY) > 400;   // départ, téléportation
    if (snap) { v.camA = a; v.camP = p; v.camX = px; v.camY = py; }
    // direction visée : surtout la trajectoire réelle (en glisse ou en tête-à-queue, la caméra ne tourne pas d'un coup)
    let target = a;
    const sp = Math.hypot(p.vx, p.vy);
    if (sp > 0.4) {
      const mv = Math.atan2(p.vy, p.vx);
      const k = Math.min(1, (sp - 0.4) / 1.2) * 0.7;
      target = a + Math.atan2(Math.sin(mv - a), Math.cos(mv - a)) * k;
    }
    const d = Math.atan2(Math.sin(target - v.camA), Math.cos(target - v.camA));
    v.camA += d * Math.min(1, frameDt * 2.6);           // rotation lente et amortie
    // position : la caméra suit avec un léger retard (la voiture glisse un peu à l'écran en accélérant / freinant)
    const f = Math.min(1, frameDt * 7);
    v.camX += (px - v.camX) * f; v.camY += (py - v.camY) * f;
    rot = -v.camA - Math.PI / 2;                         // cap de la voiture vers le haut de l'écran
    cx = v.camX; cy = v.camY;
    ay = v.h * mode.y;                                   // voiture en bas de l'écran : on voit loin devant
    zoom *= mode.zoom;
    hw = hh = Math.hypot(Math.max(ax, v.w - ax), Math.max(ay, v.h - ay)) / zoom + 8;   // zone visible (tournée)
  }
  const shx = OPT.fx ? (Math.random() - 0.5) * p.shake * 2 : 0;     // tremblement (chocs, vibreurs, vitesse)
  const shy = OPT.fx ? (Math.random() - 0.5) * p.shake * 2 : 0;
  camRot = rot;

  const enter = () => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(v.x, v.y, v.w, v.h);
    ctx.clip();
    ctx.translate(v.x + ax + shx, v.y + ay + shy);
    ctx.rotate(rot);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
  };

  enter();
  drawWorld(ctx, cx - hw, cy - hh, cx + hw, cy + hh);
  drawSkids(cx - hw, cy - hh, cx + hw, cy + hh);
  drawPitBays();
  drawGhost();
  const seen = (c) => Math.abs(c.x - cx) < hw + 40 && Math.abs(c.y - cy) < hh + 40;
  if (circuit.drawOverlay) {
    // circuit avec un pont (Suzuka) : voitures du dessous, puis le pont, puis les autres voitures
    const under = (c) => circuit.isUnder(c);
    for (const c of cars) if (under(c) && seen(c)) drawCar(c, alpha);
    circuit.drawOverlay(ctx, cx - hw, cy - hh, cx + hw, cy + hh);
    for (const c of cars) if (c !== p && !under(c) && seen(c)) drawCar(c, alpha);
    if (!under(p)) drawCar(p, alpha);
  } else {
    for (const c of cars) {
      if (c !== p && seen(c)) drawCar(c, alpha);
    }
    drawCar(p, alpha);
  }
  if (lightsVisible && p.human) drawGridMarker(p, alpha);   // sur la grille : « c'est ta voiture »
  drawParticles();
  ctx.restore();

  if (weather === "night") {
    ctx.save();
    ctx.beginPath(); ctx.rect(v.x, v.y, v.w, v.h); ctx.clip();
    drawNight(v, { cx, cy, zoom, rot, ax, ay }, alpha, shx, shy);
    ctx.restore();
  }

  enter();
  drawEmissive(alpha, cx - hw, cy - hh, cx + hw, cy + hh);
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.rect(v.x, v.y, v.w, v.h); ctx.clip();
  drawScreenFx(v);
  if (DRIFT) drawDriftCombo(v);
  ctx.restore();
}

function drawMinimap() {
  if (!miniCanvas || !OPT.minimap) return;
  const mx = Math.round((canvas.width - miniInfo.MW) / 2);
  const my = canvas.height - miniInfo.MH - 8;
  ctx.drawImage(miniCanvas, mx, my);
  const dot = (p, color, r) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(mx + miniInfo.ox + p.x * miniInfo.scale, my + miniInfo.oy + p.y * miniInfo.scale, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const c of cars) if (c.bot && !c.gone) dot(c, c.color, 2.5);
  for (const c of cars) if (c.human) dot(c, c.color, 4.5);
}

function drawLights() {
  const cx = canvas.width / 2, cy = 90, gap = 46;
  ctx.fillStyle = "rgba(0,0,0,0.75)";
  ctx.fillRect(cx - 2.5 * gap, cy - 34, 5 * gap, 68);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < lightsOn ? "#ff2a2a" : "#3a1212";
    ctx.beginPath();
    ctx.arc(cx - 2 * gap + i * gap, cy, 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

function render(alpha) {
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const v of views) renderView(v, alpha);
  if (views.length === 2) {
    ctx.fillStyle = "#000";
    ctx.fillRect(canvas.width / 2 - 2, 0, 4, canvas.height);
  }
  drawMinimap();
  if (lightsVisible) drawLights();
  if (started && gameTime < 900) {
    ctx.fillStyle = `rgba(255,255,255,${1 - gameTime / 900})`;
    ctx.font = "90px Arial Black";
    ctx.textAlign = "center";
    ctx.fillText("GO!", canvas.width / 2, canvas.height / 2);
  }
  renderHud();
}
