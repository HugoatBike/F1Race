"use strict";

/* =========================================================
   Intro du MODE CARRIÈRE (~4,5 s, on peut la passer : clic, touche ou bouton)
   Présentation du pilote aux couleurs de son écurie : traînées de vitesse, la voiture (livrée de l'équipe)
   entre en glissant, le numéro géant, l'écurie, le nom, la situation de la saison, puis la voiture repart.
   Utilisation (career.js) : CareerIntro.play({ color, colors, kicker, number, team, name, info, livery })
   ========================================================= */
const CareerIntro = (() => {
  const T_CAR_IN = 350, CAR_IN = 900, T_CAR_OUT = 3700, CAR_OUT = 550, T_END = 4300, FADE = 400;
  let cur = null;

  function play(o) {
    if (cur) cur.finish();
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = o.colors && o.colors.length ? o.colors : [o.color];
    const el = document.createElement("div");
    el.id = "cIntro";
    el.style.setProperty("--team", o.color);
    const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    el.innerHTML = `
      <canvas aria-hidden="true"></canvas>
      ${o.number != null ? `<div class="ciNum" aria-hidden="true">${esc(o.number)}</div>` : ""}
      <div class="ciText">
        <p class="ciKicker">${esc(o.kicker)}</p>
        ${o.team ? `<p class="ciTeam"><i></i>${esc(o.team)}</p>` : ""}
        <h2 class="ciName">${esc(o.name)}</h2>
        <p class="ciInfo">${esc(o.info || "")}</p>
      </div>
      <button type="button" class="ciSkip">${L("Skip", "Passer")} ⏭</button>`;
    document.body.appendChild(el);
    const cv = el.querySelector("canvas"), g = cv.getContext("2d");

    // la voiture : livrée de l'équipe (comme en course) ou la voiture rouge
    let car = null;
    const img = new Image();
    img.src = o.livery ? "img/car_2.png" : "img/car_1.png";
    img.decode().then(() => { car = o.livery ? paint(img, o.livery) : img; }).catch(() => { /* pas de voiture */ });

    let W = 0, H = 0;
    function layout() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    layout();
    addEventListener("resize", layout);

    // traînées de vitesse (défilent vers la gauche : la caméra suit la voiture)
    const streaks = Array.from({ length: 50 }, (_, i) => ({
      y: Math.random(), x: Math.random() * 1.4, len: 0.08 + Math.random() * 0.25, v: 1.2 + Math.random() * 2.2,
      w: 1 + Math.random() * 3, c: i % 3 === 2 ? "#ffffff" : colors[i % colors.length], a: 0.15 + Math.random() * 0.45
    }));

    let raf = 0, done = false;
    const t0 = performance.now();
    let last = t0;
    const easeOut = (k) => 1 - Math.pow(1 - k, 3), easeIn = (k) => k * k * k;
    const clamp01 = (k) => Math.max(0, Math.min(1, k));

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const t = now - t0, dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, W, H);
      // la voiture : entre vite puis ralentit au centre, repart d'un coup à la fin
      const len = Math.min(W * 0.3, H * 0.5), h = car ? len * car.height / car.width : 0;
      const kin = easeOut(clamp01((t - T_CAR_IN) / CAR_IN)), kout = easeIn(clamp01((t - T_CAR_OUT) / CAR_OUT));
      const x = -len / 2 + kin * (W * 0.5 + len / 2) + kout * (W * 0.5 + len);
      const y = H * 0.74;
      const speed = 0.35 + 2.2 * (1 - kin) * (t > T_CAR_IN ? 1 : 0.4) + 4 * kout;   // vitesse des traînées
      for (const s of streaks) {
        s.x -= s.v * speed * dt;
        if (s.x + s.len < -0.05) { s.x = 1.05 + Math.random() * 0.3; s.y = Math.random(); }
        const sx = s.x * W, sy = s.y * H, sl = s.len * W * (0.6 + speed * 0.25);
        const gr = g.createLinearGradient(sx, 0, sx + sl, 0);
        gr.addColorStop(0, s.c); gr.addColorStop(1, "transparent");
        g.globalAlpha = s.a; g.strokeStyle = gr; g.lineWidth = s.w;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + sl, sy); g.stroke();
      }
      g.globalAlpha = 1;
      if (car && t > T_CAR_IN) {
        // traînées de lumière derrière les roues
        const trail = len * (0.5 + 1.8 * ((1 - kin) + kout * 2)), x0 = x - len * 0.38;
        const gr = g.createLinearGradient(x0 - trail, 0, x0, 0);
        gr.addColorStop(0, "transparent"); gr.addColorStop(1, o.color);
        g.save();
        g.globalAlpha = 0.55; g.strokeStyle = gr; g.lineWidth = h * 0.1; g.lineCap = "round";
        g.shadowColor = o.color; g.shadowBlur = 12;
        for (const k of [-0.32, 0.32]) { g.beginPath(); g.moveTo(x0 - trail, y + k * h); g.lineTo(x0, y + k * h); g.stroke(); }
        g.restore();
        g.save();
        g.shadowColor = "rgba(0,0,0,0.7)"; g.shadowBlur = 24; g.shadowOffsetY = 10;
        g.drawImage(car, x - len / 2, y - h / 2, len, h);
        g.restore();
      }
      if (t > 150) el.classList.add("s1");     // titre
      if (t > 700) el.classList.add("s2");     // numéro, écurie
      if (t > 1000) el.classList.add("s3");    // nom
      if (t > 1500) el.classList.add("s4");    // infos
      if (t >= T_END) finish();
    }

    function finish() {
      if (done) return;
      done = true;
      cur = null;
      el.classList.add("out");
      removeEventListener("keydown", onKey, true);
      removeEventListener("resize", layout);
      setTimeout(() => { cancelAnimationFrame(raf); el.remove(); }, FADE);
    }
    const onKey = (e) => { e.preventDefault(); e.stopPropagation(); finish(); };
    addEventListener("keydown", onKey, true);
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); finish(); });
    raf = requestAnimationFrame(frame);
    cur = { finish };
  }

  // Livrée de l'équipe : seule la carrosserie (les pixels colorés de la voiture bleue) prend la couleur de l'équipe,
  // en gardant ses ombres et reflets ; pneus, ailerons blancs et ombre portée ne changent pas
  function paint(img, color) {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
    if (!m) return c;
    const team = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    let im;
    try { im = g.getImageData(0, 0, c.width, c.height); } catch (e) { return typeof makeLivery === "function" ? makeLivery(img, color) : img; }
    const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const r = d[i], gg = d[i + 1], b = d[i + 2], hi = Math.max(r, gg, b), sat = hi - Math.min(r, gg, b);
      const w = Math.max(0, Math.min(1, (sat - 30) / 60));
      if (!w) continue;
      const v = Math.min(1.25, (hi / 255) * 1.15), shine = Math.max(0, v - 1);   // reflets : vers le blanc
      for (let k = 0; k < 3; k++) {
        const t = Math.min(255, team[k] * Math.min(1, v) + (255 - team[k]) * shine);
        d[i + k] = d[i + k] * (1 - w) + t * w;
      }
    }
    g.putImageData(im, 0, 0);
    return c;
  }

  return { play, paint };   // paint : aussi utilisé par le podium (js/career-podium.js)
})();
