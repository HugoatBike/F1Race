"use strict";

/* =========================================================
   Fin de saison du MODE CARRIÈRE : le champion du monde fête son titre en faisant des donuts
   (~9 s, on peut passer : clic, touche ou bouton)
   - vue du dessus sur la ligne droite des stands : la voiture du champion (livrée de son écurie) arrive,
     puis tourne en rond en drift : gommes qui laissent des cercles noirs, fumée blanche
   - « Champion du monde », le nom, l'écurie et le bilan de la saison, confettis or et couleur de l'écurie
   Utilisation (career.js) : CareerChampion.play({ season, name, team, color, number, me, stats: [[valeur, libellé]], extra })
   ========================================================= */
const CareerChampion = (() => {
  const T_TITLE = 1900, T_NAME = 2400, T_STATS = 3100, T_END = 9500, FADE = 600;
  const T_IN = 1100;                                  // arrivée de la voiture, puis les donuts
  const GOLD = "#f0c24b";
  let cur = null;
  const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  function play(o) {
    if (cur) cur.finish();
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { if (o.onDone) o.onDone(); return; }
    const el = document.createElement("div");
    el.id = "cChamp";
    el.style.setProperty("--team", o.color);
    el.innerHTML = `
      <canvas aria-hidden="true"></canvas>
      <div class="chHead">
        <p class="chKicker">${esc(L(`${o.season} season`, `Saison ${o.season}`))}</p>
        <h1 class="chTitle">${L("World Champion", "Champion du monde")}</h1>
        <h2 class="chName">${o.me ? `<em>${L("YOU", "TOI")}</em>` : ""}${esc(o.name)}</h2>
        <p class="chTeam"><i></i>${esc(o.team)}${o.number != null ? ` · #${esc(o.number)}` : ""}</p>
        <div class="chStats">${(o.stats || []).map(([v, l]) => `<div><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join("")}</div>
        ${o.extra ? `<p class="chExtra">${esc(o.extra)}</p>` : ""}
      </div>
      <button type="button" class="ciSkip chSkip">${L("Skip", "Passer")} ⏭</button>`;
    document.body.appendChild(el);
    const cv = el.querySelector("canvas"), g = cv.getContext("2d");

    // voiture aux couleurs de l'écurie (même livrée que l'intro et le podium)
    let car = null;
    const img = new Image();
    img.src = "img/car_2.png";
    img.decode().then(() => {
      car = typeof CareerIntro !== "undefined" && CareerIntro.paint ? CareerIntro.paint(img, o.color)
        : typeof makeLivery === "function" ? makeLivery(img, o.color) : img;
    }).catch(() => { /* pas de voiture */ });

    // --- décor : ligne droite des stands, asphalte grainé (dessiné une fois), traces de gommes (calque qui garde tout)
    let W = 0, H = 0, dpr = 1, bg = null, marks = null, mg = null, S = null;
    function layout() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const m = Math.min(W, H);
      S = { cx: W * 0.5, cy: H * 0.7, r: m * 0.13, len: m * 0.2 };
      bg = drawBackground();
      const old = marks;
      marks = document.createElement("canvas");
      marks.width = cv.width; marks.height = cv.height;
      mg = marks.getContext("2d");
      mg.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (old) mg.drawImage(old, 0, 0, W, H);
    }
    function drawBackground() {
      const c = document.createElement("canvas");
      c.width = cv.width; c.height = cv.height;
      const b = c.getContext("2d");
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      const { cy, r } = S, top = cy - r * 1.95, bot = Math.min(H - 14, cy + r * 1.95);
      b.fillStyle = "#15171b"; b.fillRect(0, 0, W, H);
      b.fillStyle = "#2a2c31"; b.fillRect(0, top, W, bot - top);
      // grain de l'asphalte
      for (let i = 0; i < (W * (bot - top)) / 90; i++) {
        b.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.12)";
        b.fillRect(Math.random() * W, top + Math.random() * (bot - top), 2, 2);
      }
      // lignes blanches et vibreurs rouge et blanc
      const kw = Math.max(6, r * 0.09), seg = kw * 3;
      for (const y of [top, bot]) {
        b.fillStyle = "rgba(255,255,255,0.8)"; b.fillRect(0, y - 2, W, 3);
        for (let x = 0, k = 0; x < W; x += seg, k++) {
          b.fillStyle = k % 2 ? "#f2f2f2" : "#d62828";
          b.fillRect(x, y === top ? y - 2 - kw : y + 1, seg, kw);
        }
      }
      // emplacements de la grille (à gauche) et ligne d'arrivée en damier (à droite)
      b.strokeStyle = "rgba(255,255,255,0.55)"; b.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const x = S.cx - r * 2.3 - i * r * 1.5;
        for (const yy of [cy - r * 0.9, cy + r * 0.9]) {
          b.beginPath(); b.moveTo(x - r * 0.15, yy - r * 0.45); b.lineTo(x, yy - r * 0.45); b.lineTo(x, yy + r * 0.45); b.lineTo(x - r * 0.15, yy + r * 0.45); b.stroke();
        }
      }
      const fx = S.cx + r * 2.6, sq = (bot - top) / 16;
      for (let row = 0; row < 16; row++) for (let col = 0; col < 2; col++) {
        b.fillStyle = (row + col) % 2 ? "#f2f2f2" : "#111";
        b.fillRect(fx + col * sq, top + row * sq, sq, sq);
      }
      return c;
    }
    layout();
    addEventListener("resize", layout);

    // fumée : un sprite flou réutilisé (rapide)
    const puff = document.createElement("canvas");
    puff.width = puff.height = 64;
    { const p = puff.getContext("2d"), gr = p.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(235,236,240,1)"); gr.addColorStop(0.5, "rgba(225,226,232,0.45)"); gr.addColorStop(1, "rgba(220,222,228,0)");
      p.fillStyle = gr; p.fillRect(0, 0, 64, 64); }
    const smoke = [];

    // confettis
    const confetti = [];
    const palette = [GOLD, o.color, "#ffffff", GOLD];
    function burst(n) {
      for (let i = 0; i < n; i++) confetti.push({
        x: Math.random() * W, y: -20 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 1.5, vy: 1 + Math.random() * 2.5,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, w: 6 + Math.random() * 7, h: 3 + Math.random() * 4,
        c: palette[i % palette.length], ph: Math.random() * 6
      });
    }

    // --- mouvement de la voiture ---
    // 1) arrive de la gauche sur la ligne du bas du cercle ; 2) donuts : tourne autour du centre, l'avant pointé vers l'intérieur
    const st = { th: Math.PI / 2, drift: 0, prev: null };
    function carPose(t, dt) {
      const { cx, cy, r } = S;
      if (t < T_IN) {
        const k = t / T_IN, e = 1 - Math.pow(1 - k, 2);                  // freine en arrivant
        const x0 = -S.len, x = x0 + (cx - x0) * e;
        return { x, y: cy + r, a: 0, rear: false };
      }
      const tt = (t - T_IN) / 1000;
      const w = Math.min(5.2, 2.2 + tt * 4);                              // tourne de plus en plus vite
      st.th -= w * dt;
      st.drift = Math.min(1.15, st.drift + dt * 2.4);                     // l'arrière glisse vers l'extérieur
      const x = cx + r * Math.cos(st.th), y = cy + r * Math.sin(st.th);
      return { x, y, a: st.th - Math.PI / 2 - st.drift, rear: true };
    }

    let raf = 0, done = false, confettiOn = false;
    const t0 = performance.now();
    let last = t0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const t = now - t0, dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.drawImage(bg, 0, 0, W, H);

      const p = carPose(t, dt), len = S.len;
      const h = car ? len * car.height / car.width : len * 0.46;
      // roues arrière : traces de gommes et fumée
      const fx = Math.cos(p.a), fy = Math.sin(p.a), sx = -fy, sy = fx;
      const rears = [-1, 1].map((k) => ({ x: p.x - fx * len * 0.36 + sx * k * h * 0.36, y: p.y - fy * len * 0.36 + sy * k * h * 0.36 }));
      if (p.rear && st.prev) {
        mg.strokeStyle = "rgba(8,8,10,0.3)"; mg.lineWidth = h * 0.16; mg.lineCap = "round";
        for (let k = 0; k < 2; k++) { mg.beginPath(); mg.moveTo(st.prev[k].x, st.prev[k].y); mg.lineTo(rears[k].x, rears[k].y); mg.stroke(); }
        for (const q of rears) if (Math.random() < 0.7) {
          // la fumée part vers l'extérieur du cercle
          const ox = q.x - S.cx, oy = q.y - S.cy, ol = Math.hypot(ox, oy) || 1;
          smoke.push({ x: q.x, y: q.y, vx: (ox / ol) * (20 + Math.random() * 40) + (Math.random() - 0.5) * 30, vy: (oy / ol) * (20 + Math.random() * 40) + (Math.random() - 0.5) * 30 - 10,
            s: h * (0.35 + Math.random() * 0.3), life: 1, decay: 0.45 + Math.random() * 0.25 });
        }
      }
      st.prev = p.rear ? rears : null;
      g.drawImage(marks, 0, 0, W, H);

      // fumée sous la voiture (la plus ancienne), la voiture, puis la fumée fraîche par-dessus
      const drawSmoke = (fresh) => {
        for (const s of smoke) {
          if ((s.life > 0.8) !== fresh) continue;
          g.globalAlpha = Math.max(0, s.life) * (fresh ? 0.3 : 0.22);
          const d = s.s * (1 + (1 - s.life) * 5);
          g.drawImage(puff, s.x - d / 2, s.y - d / 2, d, d);
        }
        g.globalAlpha = 1;
      };
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.life -= s.decay * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.97; s.vy *= 0.97;
        if (s.life <= 0) smoke.splice(i, 1);
      }
      drawSmoke(false);
      if (car) {
        g.save();
        g.translate(p.x, p.y); g.rotate(p.a);
        g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 14; g.shadowOffsetY = 5;
        g.drawImage(car, -len / 2, -h / 2, len, h);
        g.restore();
      }
      drawSmoke(true);

      // confettis
      if (t > T_TITLE && !confettiOn) { confettiOn = true; burst(220); }
      if (confettiOn && t < T_END - 1800 && Math.random() < 0.6) burst(2);
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.vy += 0.12; c.vx *= 0.985; c.vy *= 0.985;
        c.x += c.vx + Math.sin(t / 300 + c.ph) * 0.6; c.y += c.vy; c.r += c.vr;
        if (c.y > H + 30) { confetti.splice(i, 1); continue; }
        g.save();
        g.translate(c.x, c.y); g.rotate(c.r);
        g.scale(1, Math.abs(Math.cos(t / 180 + c.ph)));
        g.fillStyle = c.c; g.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        g.restore();
      }

      if (t > 200) el.classList.add("s1");
      if (t > T_TITLE) el.classList.add("s2");
      if (t > T_NAME) el.classList.add("s3");
      if (t > T_STATS) el.classList.add("s4");
      if (t >= T_END) finish();
    }

    function finish() {
      if (done) return;
      done = true;
      cur = null;
      el.classList.add("out");
      removeEventListener("keydown", onKey, true);
      removeEventListener("resize", layout);
      setTimeout(() => { cancelAnimationFrame(raf); el.remove(); if (o.onDone) o.onDone(); }, FADE);
    }
    const onKey = (e) => { e.preventDefault(); e.stopPropagation(); finish(); };
    addEventListener("keydown", onKey, true);
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); finish(); });
    raf = requestAnimationFrame(frame);
    cur = { finish };
  }

  return { play };
})();
