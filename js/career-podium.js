"use strict";

/* =========================================================
   Podium animé du MODE CARRIÈRE, à la fin de chaque GP (~7 s, on peut le passer : clic, touche ou bouton)
   Même style que l'intro de la carrière (js/career-intro.js) :
   - projecteurs, les marches montent une à une (3e, 2e, puis 1er), chaque voiture arrive en glissant
     aux couleurs de son écurie, avec le nom du pilote, l'écurie et l'écart
   - le vainqueur est annoncé en grand, pluie de confettis aux couleurs de son écurie
   - ta place, tes points et tes points R&D apparaissent à la fin
   Utilisation (career.js) : CareerPodium.play({ kicker, podium: [{ pos, name, team, color, gap, me }], mine })
   ========================================================= */
const CareerPodium = (() => {
  const T_P3 = 700, T_P2 = 1300, T_P1 = 2000, T_WIN = 2900, T_MINE = 3800, T_END = 7200, FADE = 450;
  const GOLD = "#f0c24b";
  let cur = null;

  const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  function play(o) {
    if (cur) cur.finish();
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pod = o.podium.slice(0, 3);
    if (!pod.length) return;
    const win = pod[0];
    const el = document.createElement("div");
    el.id = "cPodium";
    el.style.setProperty("--win", win.color);

    // colonnes dans l'ordre du podium : 2e à gauche, 1er au centre, 3e à droite
    const cols = [pod[1], pod[0], pod[2]].filter(Boolean).map((p) => `
      <div class="cpCol p${p.pos}" style="--team:${p.color}">
        <div class="cpCar"><canvas></canvas></div>
        <div class="cpWho">
          ${p.me ? `<em class="cpMe">${L("YOU", "TOI")}</em>` : ""}
          <b class="cpName">${esc(p.name)}</b>
          <span class="cpTeam"><i></i>${esc(p.team)}</span>
          <span class="cpGap">${esc(p.gap || "")}</span>
        </div>
        <div class="cpStep"><span>${p.pos}</span></div>
      </div>`).join("");

    el.innerHTML = `
      <canvas class="cpFx" aria-hidden="true"></canvas>
      <div class="cpHead">
        <p class="cpKicker">${esc(o.kicker || "")}</p>
        <h2 class="cpTitle">${L("Podium", "Podium")}</h2>
      </div>
      <div class="cpWinner"><p>${L("Winner", "Vainqueur")}</p><h3>${esc(win.name)}</h3></div>
      <div class="cpStage">${cols}</div>
      ${o.mine ? `<p class="cpMine">${esc(o.mine)}</p>` : ""}
      <button type="button" class="ciSkip cpSkip">${L("Skip", "Passer")} ⏭</button>`;
    document.body.appendChild(el);

    // voitures aux couleurs des écuries (même livrée que l'intro), tournées vers le centre du podium
    const img = new Image();
    img.src = "img/car_2.png";
    img.decode().then(() => {
      el.querySelectorAll(".cpCol").forEach((col, k) => {
        const p = [pod[1], pod[0], pod[2]].filter(Boolean)[k];
        const src = typeof CareerIntro !== "undefined" && CareerIntro.paint ? CareerIntro.paint(img, p.color)
          : typeof makeLivery === "function" ? makeLivery(img, p.color) : img;
        const cv = col.querySelector(".cpCar canvas");
        cv.width = src.width; cv.height = src.height;
        const g = cv.getContext("2d");
        if (p.pos === 3) { g.translate(cv.width, 0); g.scale(-1, 1); }   // le 3e (à droite) regarde vers la gauche
        g.drawImage(src, 0, 0);
      });
    }).catch(() => { /* pas de voiture */ });

    // --- effets : projecteurs et confettis ---
    const cv = el.querySelector(".cpFx"), g = cv.getContext("2d");
    let W = 0, H = 0;
    function layout() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    layout();
    addEventListener("resize", layout);

    const confetti = [];
    const palette = [win.color, GOLD, "#ffffff", win.color, GOLD];
    function burst(n, fromTop) {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const v = 6 + Math.random() * 9;
        confetti.push(fromTop
          ? { x: Math.random() * W, y: -20 - Math.random() * H * 0.4, vx: (Math.random() - 0.5) * 1.5, vy: 1 + Math.random() * 2 }
          : { x: W / 2 + (Math.random() - 0.5) * 60, y: H * 0.55, vx: Math.cos(a) * v, vy: Math.sin(a) * v });
        const c = confetti[confetti.length - 1];
        Object.assign(c, { r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, w: 6 + Math.random() * 7, h: 3 + Math.random() * 4, c: palette[i % palette.length], ph: Math.random() * 6 });
      }
    }

    // projecteur : cône de lumière depuis le haut vers une colonne
    function beam(xTarget, alpha, color) {
      if (alpha <= 0) return;
      const x0 = W / 2 + (xTarget - W / 2) * 0.35, y1 = H * 0.86, half = W * 0.075;
      const gr = g.createLinearGradient(0, 0, 0, y1);
      gr.addColorStop(0, `rgba(255,255,255,${0.16 * alpha})`);
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(x0 - 6, 0); g.lineTo(x0 + 6, 0); g.lineTo(xTarget + half, y1); g.lineTo(xTarget - half, y1); g.closePath(); g.fill();
      const halo = g.createRadialGradient(xTarget, y1, 0, xTarget, y1, half * 1.6);
      halo.addColorStop(0, color + "44"); halo.addColorStop(1, "transparent");
      g.fillStyle = halo; g.fillRect(xTarget - half * 2, y1 - half, half * 4, half * 2);
    }

    let raf = 0, done = false, burstDone = false;
    const t0 = performance.now();
    const k01 = (t, a, d) => Math.max(0, Math.min(1, (t - a) / d));
    const colX = (pos) => W / 2 + (pos === 1 ? 0 : pos === 2 ? -1 : 1) * Math.min(W * 0.27, 340);

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const t = now - t0;
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      for (const p of pod) beam(colX(p.pos), k01(t, { 1: T_P1, 2: T_P2, 3: T_P3 }[p.pos], 500), p.pos === 1 ? GOLD : p.color);
      g.globalCompositeOperation = "source-over";

      if (t > T_WIN && !burstDone) { burstDone = true; burst(140, false); burst(160, true); }
      if (t > T_WIN && t < T_END - 1500 && Math.random() < 0.5) burst(2, true);   // pluie continue
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.vy += 0.18; c.vx *= 0.985; c.vy *= 0.985;
        c.x += c.vx + Math.sin(t / 300 + c.ph) * 0.6; c.y += c.vy; c.r += c.vr;
        if (c.y > H + 30) { confetti.splice(i, 1); continue; }
        g.save();
        g.translate(c.x, c.y); g.rotate(c.r);
        g.scale(1, Math.abs(Math.cos(t / 180 + c.ph)));                       // le confetti tourne sur lui-même
        g.fillStyle = c.c; g.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        g.restore();
      }

      if (t > 150) el.classList.add("s1");
      if (t > T_P3) el.classList.add("t3");
      if (t > T_P2) el.classList.add("t2");
      if (t > T_P1) el.classList.add("t1");
      if (t > T_WIN) el.classList.add("win");
      if (t > T_MINE) el.classList.add("mine");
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
