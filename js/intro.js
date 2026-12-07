"use strict";

/* =========================================================
   Intro du site (~5 s, une fois par session du navigateur), qu'on peut passer (clic, touche ou bouton)
   1) les 5 feux rouges s'allument puis s'éteignent
   2) dans une épingle, la voiture rouge freine plus tard que l'autre et plonge à la corde : un « divebomb »
   3) le titre Divebomb Racing arrive, puis l'intro s'efface sur le menu
   index.html ajoute la classe "intro" à <html> avant le chargement (menu caché, pas de flash) ;
   ce fichier est chargé juste après i18n.js (voir js/load.js).
   ========================================================= */
(function () {
  const SEEN_KEY = "divebomb.introSeen";
  const root = document.documentElement;
  const done = () => root.classList.remove("intro");
  let seen = false;
  try { seen = !!sessionStorage.getItem(SEEN_KEY); sessionStorage.setItem(SEEN_KEY, "1"); } catch (e) { seen = true; }
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (seen || reduce || !root.classList.contains("intro")) { done(); return; }

  // ---- Chronologie (ms) ----
  const T_LIGHT0 = 350, T_LIGHT_GAP = 320, T_OUT = 2150;       // feux : 1 toutes les 0,32 s, extinction
  const T_TITLE = T_OUT + 1150, T_TAG = T_TITLE + 450, T_END = T_TITLE + 2000, FADE = 450;

  // ---- Interface ----
  const el = document.createElement("div");
  el.id = "intro";
  el.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="inTitle"><h1>Divebomb Racing</h1><p>${L("Brake later. Exit first.", "Freine plus tard. Sors devant.")}</p></div>
    <button type="button" class="inSkip">${L("Skip intro", "Passer l'intro")} ⏭</button>
    <small class="inHint">${L("Press any key to skip", "Appuie sur une touche pour passer")}</small>`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas"), g = cv.getContext("2d");
  const imgs = ["img/car_1.png", "img/car_2.png"].map((src) => { const i = new Image(); i.src = src; return i; });

  let raf = 0, t0 = performance.now(), last = t0, finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    el.classList.add("out");
    done();
    removeEventListener("keydown", onKey, true);
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); }, FADE);
  }
  const onKey = (e) => { e.preventDefault(); e.stopPropagation(); finish(); };
  addEventListener("keydown", onKey, true);
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); finish(); });

  // ---- Scène : une épingle vue du dessus (droite vers la droite, demi-tour, retour vers la gauche) ----
  let W = 0, H = 0, S = null;
  function layout() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = Math.min(0.2 * H, 0.16 * W), xc = W * 0.66, yc = H * 0.42, x0 = -0.15 * W;
    S = { R, xc, yc, x0, S1: xc - x0, ARC: Math.PI * R, tw: R * 0.95, car: R * 0.52 };
  }
  layout();
  addEventListener("resize", layout);
  // position sur la ligne centrale (d) avec un décalage latéral (lat > 0 = extérieur)
  function pose(d, lat) {
    const { R, xc, yc, S1, ARC } = S;
    if (d < S1) return { x: xc - (S1 - d), y: yc + R + lat, a: 0 };
    if (d < S1 + ARC) {
      const th = Math.PI / 2 - (d - S1) / R;                   // de +90° (bas) à -90° (haut), par la droite
      return { x: xc + (R + lat) * Math.cos(th), y: yc + (R + lat) * Math.sin(th), a: th - Math.PI / 2 };
    }
    return { x: xc - (d - S1 - ARC), y: yc - R - lat, a: Math.PI };
  }
  // Voitures : la blanche freine tôt, la rouge arrive plus vite, freine plus tard et passe à l'intérieur
  const mk = (o) => ({ ...o, d: null, v: 0, marks: [] });
  const cars = [
    mk({ img: 1, d0: 0.30, v0: 0.95, vmax: 1.3, brake: 0.34, dec: 1.7, vmin: 0.40, acc: 1.1, exit: 1.0, lat: () => 0.22 }),
    mk({ img: 0, d0: -0.16, v0: 1.3, vmax: 1.45, brake: 0.13, dec: 3.0, vmin: 0.47, acc: 1.4, exit: 0.75, dive: true })
  ];
  const smoke = [];
  function step(c, dt) {
    const { S1, ARC } = S;
    if (c.d === null) { c.d = c.d0 * S1; c.v = c.v0 * W; }
    let braking = false;
    if (c.d > S1 + ARC * c.exit) c.v = Math.min(c.vmax * W, c.v + c.acc * W * dt);
    else if (c.d > S1 - c.brake * W) { braking = c.v > c.vmin * W * 1.02; c.v = Math.max(c.vmin * W, c.v - c.dec * W * dt); }
    c.d += c.v * dt;
    // ligne : la rouge plonge vers la corde au freinage, puis revient au milieu en sortie
    let lat = 0;
    if (c.dive) {
      const k = Math.min(1, Math.max(0, (c.d - (S1 - 0.4 * W)) / (0.3 * W)));
      const back = Math.min(1, Math.max(0, (c.d - (S1 + ARC * 0.8)) / (0.25 * W)));
      lat = -0.3 * S.tw * k * (1 - back);
    } else lat = c.lat() * S.tw;
    c.p = pose(c.d, lat);
    // traces de freinage et fumée (la rouge bloque ses roues en plongeant)
    if (c.dive && braking) {
      const back = { x: c.p.x - Math.cos(c.p.a) * S.car * 0.42, y: c.p.y - Math.sin(c.p.a) * S.car * 0.42 };
      c.marks.push(back);
      if (Math.random() < 0.7) smoke.push({ x: back.x, y: back.y, r: S.car * 0.12, life: 1, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30 });
    } else if (c.marks.length && c.marks[c.marks.length - 1] !== null) c.marks.push(null);
  }

  function drawTrack(alpha) {
    const { R, xc, yc, tw } = S;
    g.save();
    g.globalAlpha = alpha;
    const path = (r) => { g.beginPath(); g.moveTo(-50, yc + r); g.lineTo(xc, yc + r); g.arc(xc, yc, r, Math.PI / 2, -Math.PI / 2, true); g.lineTo(-50, yc - r); };
    // bas-côtés (et l'intérieur de l'épingle), piste, lignes blanches
    path(R); g.fillStyle = "#16181c"; g.fill();
    path(R); g.strokeStyle = "#16181c"; g.lineWidth = tw * 1.9; g.stroke();
    path(R); g.strokeStyle = "#2a2d33"; g.lineWidth = tw; g.stroke();
    for (const s of [-1, 1]) { path(R + s * tw / 2); g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 2; g.stroke(); }
    // vibreurs rouge et blanc à la corde de l'épingle
    const kr = R - tw / 2 - 5;
    for (let i = 0; i < 14; i++) {
      const a0 = Math.PI / 2 - (i / 14) * Math.PI, a1 = Math.PI / 2 - ((i + 1) / 14) * Math.PI;
      g.beginPath(); g.arc(xc, yc, kr, a0, a1, true);
      g.strokeStyle = i % 2 ? "#f2f2f2" : "#d62828"; g.lineWidth = 9; g.stroke();
    }
    g.restore();
  }
  function drawCar(c) {
    const im = imgs[c.img];
    if (!c.p || !im.complete || !im.naturalWidth) return;
    const L_ = S.car, h = L_ * im.naturalHeight / im.naturalWidth;
    g.save();
    g.translate(c.p.x, c.p.y); g.rotate(c.p.a);
    g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 10; g.shadowOffsetY = 4;
    g.drawImage(im, -L_ / 2, -h / 2, L_, h);
    g.restore();
  }
  function drawLights(t) {
    const n = 5, r = Math.min(W, H) * 0.028, gap = r * 3.1, cx = W / 2, cy = H * 0.5;
    const lit = t >= T_OUT ? 0 : Math.max(0, Math.min(n, Math.floor((t - T_LIGHT0) / T_LIGHT_GAP) + 1));
    const fade = t < T_OUT ? 1 : Math.max(0, 1 - (t - T_OUT) / 500);
    if (fade <= 0) return;
    g.save(); g.globalAlpha = fade;
    for (let i = 0; i < n; i++) {
      const x = cx + (i - (n - 1) / 2) * gap;
      g.fillStyle = "#1b1d22"; g.strokeStyle = "#2c3038"; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(x - r * 1.35, cy - r * 2.6, r * 2.7, r * 5.2, r * 0.5); g.fill(); g.stroke();
      for (const dy of [-1.2, 1.2]) {
        g.beginPath(); g.arc(x, cy + dy * r, r * 0.85, 0, 2 * Math.PI);
        if (i < lit) { g.fillStyle = "#ff2b2b"; g.shadowColor = "rgba(255,43,43,0.9)"; g.shadowBlur = r * 1.4; }
        else { g.fillStyle = "#3a1414"; g.shadowBlur = 0; }
        g.fill(); g.shadowBlur = 0;
      }
    }
    g.restore();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const t = now - t0, dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    g.clearRect(0, 0, W, H);
    const sceneT = t - T_OUT;
    if (sceneT > -300) {
      drawTrack(Math.min(1, (sceneT + 300) / 500));
      if (sceneT > 0) for (const c of cars) step(c, dt);
      // traces de pneus
      g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = S.car * 0.09; g.lineCap = "round";
      for (const c of cars) {
        g.beginPath(); let pen = false;
        for (const m of c.marks) { if (!m) { pen = false; continue; } if (pen) g.lineTo(m.x, m.y); else { g.moveTo(m.x, m.y); pen = true; } }
        g.stroke();
      }
      for (const c of cars) drawCar(c);
      // fumée des pneus bloqués
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.life -= dt * 1.1; s.r += dt * S.car * 0.5; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.life <= 0) { smoke.splice(i, 1); continue; }
        const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        gr.addColorStop(0, `rgba(210,212,218,${s.life * 0.3})`); gr.addColorStop(1, "rgba(210,212,218,0)");
        g.fillStyle = gr;
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, 2 * Math.PI); g.fill();
      }
    }
    drawLights(t);
    if (t >= T_TITLE) el.classList.add("title");
    if (t >= T_TAG) el.classList.add("tag");
    if (t >= T_END) finish();
  }
  raf = requestAnimationFrame(frame);
})();
