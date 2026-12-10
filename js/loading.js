"use strict";

/* =========================================================
   Écran de chargement d'une course (plein écran, entre le menu et la grille de départ)
   - le tracé du circuit se dessine au fil du chargement, une voiture en fait le tour
   - 5 feux rouges s'allument comme au départ d'un Grand Prix, puis s'éteignent : c'est parti
   - affiché au moins MIN_MS (le chargement réel est souvent plus court) ; plus longtemps si besoin
   Utilisation (game.js) : const ld = LoadingScreen.show(circuit) ; ld.progress(f) ; await ld.finish() ; ld.hide()
   ========================================================= */
const LoadingScreen = (() => {
  const MIN_MS = 3200;                       // durée minimale (le tout dure ~3,5 s avec l'extinction des feux)
  const LIGHTS_OUT_MS = 350;
  const LAP_MS = 2600;                       // un tour de la petite voiture
  const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TIPS = [
    ["Change tyres: enter the pit lane and stop in your box.", "Changer de pneus : entre dans la voie des stands et arrête-toi dans ton emplacement."],
    ["Stay close behind another car: slipstream and DRS make you faster.", "Reste dans les roues d'une voiture : l'aspiration et le DRS te rendent plus rapide."],
    ["3 track limits warnings = +5 s penalty.", "3 avertissements pour limites de piste = +5 s de pénalité."],
    ["Soft tyres are fast but wear out quickly; hards last much longer.", "Les tendres sont rapides mais s'usent vite ; les durs tiennent beaucoup plus longtemps."],
    ["Press C to change the camera.", "Appuie sur C pour changer de caméra."],
    ["Brake in a straight line, then turn in: you'll exit the corner faster.", "Freine en ligne droite, puis tourne : tu sortiras plus vite du virage."],
    ["Wet track: less grip, brake earlier.", "Piste mouillée : moins d'adhérence, freine plus tôt."],
    ["Esc or P: pause (online, the race goes on).", "Échap ou P : pause (en ligne, la course continue)."]
  ];
  const DRIFT_TIPS = [
    ["Handbrake (Space / R1) + steering: the car starts to slide.", "Frein à main (Espace / R1) + volant : la voiture part en glisse."],
    ["Countersteer to reduce the angle, then swing to the other side: the combo goes on.", "Contre-braque pour réduire l'angle, puis bascule de l'autre côté : le combo continue."],
    ["Hitting a wall or leaving the track loses the current combo.", "Toucher un mur ou sortir de la piste fait perdre le combo en cours."],
    ["More angle and more speed = more points. The multiplier goes up to ×5.", "Plus d'angle et plus de vitesse = plus de points. Le multiplicateur monte jusqu'à ×5."]
  ];
  const STEPS = [
    [0.3, "Laying the asphalt…", "On coule l'asphalte…"],
    [0.6, "Painting the kerbs…", "On peint les vibreurs…"],
    [0.9, "Setting up the grandstands…", "On installe les tribunes…"],
    [1.01, "Warming up the tyres…", "On chauffe les pneus…"]
  ];

  let el = null, cv = null, raf = 0, st = null;
  const $ = (s) => el.querySelector(s);

  function build() {
    if (el) return;
    el = document.createElement("div");
    el.id = "loadingScreen";
    el.hidden = true;
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.innerHTML = `
      <div class="ldBrand">Divebomb Racing</div>
      <canvas class="ldMap" aria-hidden="true"></canvas>
      <h2 class="ldName"></h2>
      <p class="ldMeta"></p>
      <div class="ldLights" aria-hidden="true">${"<span><i></i><i></i></span>".repeat(5)}</div>
      <div class="ldBar"><i></i></div>
      <p class="ldStatus"><span class="ldStep"></span><b class="ldPct">0 %</b></p>
      <p class="ldTip"></p>`;
    document.body.appendChild(el);
    cv = $(".ldMap");
  }

  // Contour du circuit, mis à l'échelle du canvas (pivoté d'un quart de tour s'il est très allongé, comme l'aperçu)
  function fitOutline(c, W, H) {
    let o = circuitOutline(c), xs = o.x, ys = o.y;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < o.N; i++) { x0 = Math.min(x0, xs[i]); x1 = Math.max(x1, xs[i]); y0 = Math.min(y0, ys[i]); y1 = Math.max(y1, ys[i]); }
    if (y1 - y0 > 1.6 * (x1 - x0)) { xs = o.y; ys = o.x.map((v) => -v); [x0, x1, y0, y1] = [y0, y1, -x1, -x0]; }
    const pad = 22, s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
    const ox = (W - s * (x1 - x0)) / 2 - s * x0, oy = (H - s * (y1 - y0)) / 2 - s * y0;
    return { N: o.N, x: xs.map((v) => ox + s * v), y: ys.map((v) => oy + s * v), drs: o.drs };
  }

  function draw(now) {
    raf = requestAnimationFrame(draw);
    const t = now - st.t0;
    const p = st.out ? 1 : Math.min(st.built, t / MIN_MS);           // progression affichée
    // canvas à la taille réelle (écran haute densité)
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr) || !st.o) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      st.o = fitOutline(st.c, W, H);
    }
    const g = cv.getContext("2d"), o = st.o, n = Math.max(1, Math.floor(p * o.N));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineJoin = "round"; g.lineCap = "round";
    const path = (a, b) => { g.beginPath(); g.moveTo(o.x[a], o.y[a]); for (let i = a + 1; i <= b; i++) g.lineTo(o.x[i % o.N], o.y[i % o.N]); };
    // tracé complet en fond, puis la partie « construite » (blanc, lueur rouge)
    path(0, o.N); g.strokeStyle = "rgba(255,255,255,0.07)"; g.lineWidth = 12; g.stroke();
    path(0, n); g.strokeStyle = "#2c3038"; g.lineWidth = 12; g.stroke();
    g.save(); g.shadowColor = "rgba(214,40,40,0.65)"; g.shadowBlur = 14;
    path(0, n); g.strokeStyle = "#f2f2f2"; g.lineWidth = 3.5; g.stroke(); g.restore();
    // zones DRS déjà construites
    g.strokeStyle = "#3ddc84"; g.lineWidth = 3.5;
    for (const [a, b] of o.drs) if (a < n) { path(a, Math.min(b, n)); g.stroke(); }
    // ligne de départ (damier)
    const tx = o.x[1] - o.x[0], ty = o.y[1] - o.y[0], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
    for (let k = -2; k < 2; k++) {
      g.fillStyle = k % 2 ? "#fff" : "#111";
      g.fillRect(o.x[0] + nx * k * 4 - 2, o.y[0] + ny * k * 4 - 2, 4, 4);
    }
    // la voiture qui tourne (avec sa traînée), sur la partie déjà construite
    if (!reduceMotion()) {
      const head = Math.floor(((t % LAP_MS) / LAP_MS) * o.N);
      if (head <= n || st.out) {
        const TRAIL = Math.max(8, Math.round(o.N / 14));
        for (let k = TRAIL; k >= 0; k--) {
          const i = (head - k + o.N) % o.N;
          if (!st.out && i > n) continue;
          g.fillStyle = `rgba(214,40,40,${(1 - k / TRAIL) * 0.55})`;
          g.beginPath(); g.arc(o.x[i], o.y[i], 2.5 + 2 * (1 - k / TRAIL), 0, 2 * Math.PI); g.fill();
        }
        g.fillStyle = "#fff"; g.beginPath(); g.arc(o.x[head], o.y[head], 3.2, 0, 2 * Math.PI); g.fill();
      }
    }
    // feux, barre, texte
    const lit = st.out ? 0 : Math.min(5, Math.floor(p * 5 + 1e-6));
    if (lit !== st.lit) { st.lit = lit; el.querySelectorAll(".ldLights span").forEach((s, i) => s.classList.toggle("on", i < lit)); }
    $(".ldBar i").style.width = (p * 100).toFixed(1) + "%";
    const pct = Math.round(p * 100) + " %";
    if ($(".ldPct").textContent !== pct) $(".ldPct").textContent = pct;
    const step = st.out ? L("Lights out and away we go!", "Extinction des feux, c'est parti !") : (() => { const s = STEPS.find((x) => p < x[0]) || STEPS[STEPS.length - 1]; return L(s[1], s[2]); })();
    if ($(".ldStep").textContent !== step) $(".ldStep").textContent = step;
  }

  function show(c) {
    build();
    cancelAnimationFrame(raf);
    st = { c, t0: performance.now(), built: 0, out: false, lit: -1, o: null };
    const w = typeof WEATHER_LABEL !== "undefined" ? WEATHER_LABEL[weather] : "";
    const laps = typeof totalLaps !== "undefined" ? totalLaps : 0;
    $(".ldName").textContent = c.name;
    $(".ldMeta").textContent = [c.length, laps && laps < 9999 ? `${laps} ${laps > 1 ? L("laps", "tours") : L("lap", "tour")}` : "", w].filter(Boolean).join(" · ");
    const tips = disciplineOf(c) === "drift" ? DRIFT_TIPS : TIPS, tip = tips[Math.floor(Math.random() * tips.length)];
    $(".ldTip").textContent = L(tip[0], tip[1]);
    el.className = "";
    el.hidden = false;
    raf = requestAnimationFrame(draw);
    return {
      progress(f) { st.built = Math.max(st.built, Math.min(1, f)); },
      // fin du chargement : attend la durée minimale, puis les feux s'éteignent
      async finish() {
        st.built = 1;
        const left = MIN_MS - (performance.now() - st.t0);
        if (left > 0) await new Promise((r) => setTimeout(r, left));
        st.out = true;
        el.classList.add("go");
        await new Promise((r) => setTimeout(r, LIGHTS_OUT_MS));
      },
      hide
    };
  }

  function hide() {
    if (!el || el.hidden) return;
    el.classList.add("out");                                  // fondu (voir css/loading.css)
    setTimeout(() => { el.hidden = true; el.className = ""; cancelAnimationFrame(raf); }, 400);
  }

  return { show, hide };
})();
