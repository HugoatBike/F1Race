"use strict";

/* =========================================================
   QUALIFICATIONS (option du menu, pour tous les modes sauf chrono ; en ligne : choix de l'hôte)
   À charger APRÈS js/championship.js (on enveloppe les fonctions du jeu, comme les autres modes).

   - avant les feux de départ : un tour lancé avec TOUS les pilotes en même temps (départ lancé au même endroit)
   - pas de collisions, d'aspiration, d'usure ni de pénalités : même adhérence pour tous
   - chaque pilote ne voit que sa voiture + le pilote en tête sur la piste (en transparent) ; les autres sont invisibles
   - sortie de piste (herbe, gravier, mur) = tour invalidé : départ derrière tous les tours valides
   - le classement des qualifications décide la grille de départ de la course
   - en ligne : chaque PC chronomètre SA voiture (le temps part avec son état : tt / fin), l'hôte chronomètre les bots,
     décide la grille et l'envoie à tous ("qgrid") ; puis 2e départ synchronisé (ready / go) avant les feux
   ========================================================= */
(function () {
  const $ = (s) => document.querySelector(s);
  const toggle = $("#qualiToggle");
  if (!toggle) return;                                     // index.html sans l'option

  const PREF_KEY = "divebomb.quali";
  const FLY_MAX = 1500 * PX_PER_M;                         // élan : au plus 1,5 km avant la ligne
  const WAIT_AFTER_HUMANS = 15000;                         // les humains ont fini : on attend les bots au plus 15 s
  const MAX_SESSION = 15 * 60000;                          // sécurité
  const GHOST_ALPHA = 0.4;

  const Q = { on: false, ended: false, humansDoneAt: null, resolve: null, savedOpt: null, ghost: null, grid: null, online: false };
  const NQ = () => window.NetQ;                            // pont vers online.js (absent : pas de multijoueur)

  /* ---------- Menu ---------- */
  toggle.checked = !!storeGet(PREF_KEY, false);
  // Qualifications activées : la place choisie sur la grille ne sert plus
  function syncQualiUI() {
    const q = toggle.checked && discipline !== "drift";
    if (gridRandom) gridRandom.disabled = q;
    if (gridSelect) gridSelect.disabled = q || (gridRandom && gridRandom.checked);
    const picker = gridSelect && gridSelect.closest(".gridPicker");
    if (picker) picker.title = q ? L("Grid set by qualifying", "Grille décidée par les qualifications") : "";
  }
  const oSync = syncGridUI;
  syncGridUI = function () { oSync(); syncQualiUI(); };
  toggle.addEventListener("change", () => { storeSet(PREF_KEY, toggle.checked); syncQualiUI(); });
  window.addEventListener("disciplinechange", () => syncGridUI());
  syncQualiUI();

  /* ---------- Quand y a-t-il des qualifications ? ---------- */
  const isOnline = () => cars.some((c) => c.netId !== undefined);
  function wanted() {
    if (DRIFT) return false;                               // drift : pas de qualifications
    if (cars.length < 2) return false;                     // chrono (un seul pilote) ou seul en piste
    if (isOnline()) return !!(NQ() && NQ().quali());       // en ligne : réglage de l'hôte, identique sur tous les PC
    return toggle.checked;
  }

  /* ---------- Départ lancé (même principe que le mode chrono) ---------- */
  function flyingStart() {
    const N = track.N, prof = speedProfile;
    let dist, v;
    if (prof) {
      const maxN = Math.min(Math.floor(N / 3), Math.round(FLY_MAX / DS));
      let best = 1;
      for (let n = 2; n <= maxN; n++) {
        const s = prof[(N - n) % N];
        if (s < prof[(N - best) % N]) best = n;
        else if (s > prof[(N - best) % N] + 0.6) break;
      }
      dist = Math.max(60, best * DS);
      v = prof[(N - best) % N] * 0.95;
    } else {
      dist = 200; v = 2;
    }
    return { spot: gridSpot(-dist, 0), v };
  }
  function placeFlying(p, f) {
    const { spot, v } = f;
    p.x = p.px = spot.x; p.y = p.py = spot.y;
    p.angle = p.pa = spot.angle; p.ti = spot.i;
    p.vx = Math.cos(spot.angle) * v; p.vy = Math.sin(spot.angle) * v; p.velocity = v;
    p.rpm = 0.6; p.gear = 4;
    p.lap = 0; p.sector = 0; p.sectorTimes = [0, 0, 0]; p.lapStart = 0;
    p.qArmed = false; p.qValid = true; p.qTime = null; p.qEst = false;
    p.tx = p.x; p.ty = p.y; p.ta = p.angle; p.since = 0;   // (voitures distantes : leur position arrive par le réseau)
    if (p.brain) p.brain.reaction = 0;                     // pas de temps de réaction : on est déjà lancé
  }

  /* ---------- Chronométrage ---------- */
  // Instant précis (ms) où la voiture franchit la porte pendant ce pas de simulation, ou -1
  function gateT(p, g) {
    const dx = p.x - p.px, dy = p.y - p.py;
    if (dx * g.tx + dy * g.ty <= 0) return -1;
    const s1 = (p.px - g.x) * g.tx + (p.py - g.y) * g.ty;
    const s2 = (p.x - g.x) * g.tx + (p.y - g.y) * g.ty;
    if (!(s1 < 0 && s2 >= 0)) return -1;
    const f = s1 / (s1 - s2);
    const cx = p.px + dx * f, cy = p.py + dy * f;
    if (Math.abs((cx - g.x) * g.nx + (cy - g.y) * g.ny) >= g.hw) return -1;
    return gameTime - (1 - f) * STEP * 1000;
  }
  function sectorDone(p, prefix, idx, time) {
    if (!prefix) return;
    if (p.qValid) return setSector(prefix, idx, time, p);
    const e = $(`#${prefix}_s${idx + 1}`);
    if (e) { e.textContent = `S${idx + 1} ×`; e.className = ""; }
  }
  // Résultat d'une voiture : { t, v (valide) } ou null. Voiture distante (en ligne) : déduit de son état
  // (tour fini : temps total = temps du tour, + 1e8 si le tour est invalidé)
  function result(c) {
    if (c.qTime !== null && c.qTime !== undefined) return { t: c.qTime, v: !!c.qValid };
    if (c.remote && c.finished && c.totalTime > 0) return c.totalTime >= 1e8 ? { t: c.totalTime - 1e8, v: false } : { t: c.totalTime, v: true };
    return null;
  }
  // Position provisoire d'un temps parmi les tours valides déjà terminés
  const provisional = (t) => 1 + cars.filter((c) => { const r = result(c); return r && r.v && r.t < t; }).length;

  function qualiSectors(p, prefix) {
    if (p.finished || p.remote) return;                    // voiture distante : chronométrée sur son PC
    const g = track.gates;
    let t;
    if (!p.qArmed) {                                       // tour de lancement : le chrono part à la ligne
      t = gateT(p, g[2]);
      if (t >= 0) {
        p.qArmed = true; p.sector = 0; p.sectorTimes = [0, 0, 0]; p.lapStart = t;
        if (p.human) toast(`${p.name} · ${L("Flying lap!", "Tour lancé !")}`, "good", 1500);
      }
      return;
    }
    if (p.sector === 0 && (t = gateT(p, g[0])) >= 0) {
      p.sector = 1; p.sectorTimes[0] = t - p.lapStart;
      sectorDone(p, prefix, 0, p.sectorTimes[0]);
    }
    if (p.sector === 1 && (t = gateT(p, g[1])) >= 0) {
      p.sector = 2; p.sectorTimes[1] = t - p.lapStart - p.sectorTimes[0];
      sectorDone(p, prefix, 1, p.sectorTimes[1]);
    }
    if (p.sector === 2 && (t = gateT(p, g[2])) >= 0) {
      const lap = Math.round(t - p.lapStart);
      p.sectorTimes[2] = t - p.lapStart - p.sectorTimes[0] - p.sectorTimes[1];
      sectorDone(p, prefix, 2, p.sectorTimes[2]);
      p.qTime = lap; p.lastLap = lap; p.lap = 1;
      if (p.qValid) p.bestLap = lap;
      p.totalTime = p.qValid ? lap : 1e8 + lap;            // (classement en direct : tours invalides derrière)
      p.finished = true;
      if (p.human) {
        if (p.qValid) {
          toast(`${p.name} · ${fmt(lap)}${L(":", " :")} P${provisional(lap)} ${L("provisional", "provisoire")}`, "purple", 3200);
          Sound.radio(true);
          const rkey = recordKey(weather), rec = records[rkey];
          if (!rec || lap < rec) { records[rkey] = lap; storeSet(RECORDS_KEY, records); if (rec) setTimeout(() => toast(L("New lap record!", "Nouveau record du circuit !"), "purple", 3000), 1000); }
        } else {
          toast(`${p.name} · ${L("Lap invalidated: starting from the back", "Tour invalidé : départ en fond de grille")}`, "warn", 3200);
          Sound.radio(false);
        }
      }
    }
  }

  // Bot pas arrivé à la fin de la session : temps estimé d'après la distance parcourue
  function estimate(c) {
    if (c.finished || !c.qArmed) return;
    const d = track.s[c.ti];
    if (c.sector === 0 && d > track.length * 0.5) return;
    if (d < track.length * 0.3) return;
    c.qTime = Math.round((gameTime - c.lapStart) * track.length / d);
    c.qEst = true;
  }

  // Ordre de la grille : tours valides au temps, puis tours invalides, puis les autres (distance parcourue)
  function gridOrder() {
    const R = new Map(cars.map((c) => [c, result(c)]));
    const key = (c) => { const r = R.get(c); return !r ? 2 : r.v ? 0 : 1; };
    return cars.slice().sort((a, b) => key(a) - key(b) || (key(a) < 2 ? R.get(a).t - R.get(b).t : progress(b) - progress(a)));
  }

  /* ---------- Visibilité : ta voiture + le premier en piste (transparent), les autres invisibles ---------- */
  const leaderFor = (viewer) => standings.find((c) => c !== viewer && !c.finished && !c.gone) || null;
  function withVisibility(viewer, keepHumans, fn) {
    const ghost = leaderFor(viewer);
    const hidden = cars.filter((c) => c !== viewer && c !== ghost && !c.gone && !(keepHumans && c.human));
    for (const c of hidden) c.gone = true;
    Q.ghost = ghost;
    try { return fn(); } finally { for (const c of hidden) c.gone = false; Q.ghost = null; }
  }

  /* ---------- Branchement sur le jeu ---------- */
  const o = { countdown, handleSectors, trackLimits, checkRaceEnd, renderHud, renderBoard, renderView, drawMinimap, fadeOf, botControls, rankToasts };
  const oSound = Sound.update;

  handleSectors = function (p, prefix) { return Q.on ? qualiSectors(p, prefix) : o.handleSectors(p, prefix); };
  trackLimits = function (p) {
    if (!Q.on) return o.trackLimits(p);
    if (p.remote) return;
    if (p.qArmed && p.qValid && !p.finished && p.zone >= 2) {
      p.qValid = false;
      if (p.human) toast(`${p.name} · ${L("Lap invalidated: off track", "Tour invalidé : sortie de piste")}`, "warn", 2600);
    }
  };
  rankToasts = function () { if (!Q.on) o.rankToasts(); };
  // Les bots roulent comme s'ils étaient seuls en piste (pas de dépassement à gérer : voitures fantômes)
  botControls = function (bot) {
    if (!Q.on) return o.botControls(bot);
    const all = cars;
    cars = [bot];
    try { return o.botControls(bot); } finally { cars = all; }
  };
  fadeOf = function (c) { const f = o.fadeOf(c); return Q.ghost === c ? f * GHOST_ALPHA : f; };
  renderView = function (v, alpha) { return Q.on ? withVisibility(v.p, false, () => o.renderView(v, alpha)) : o.renderView(v, alpha); };
  drawMinimap = function () { return Q.on ? withVisibility(player1, true, () => o.drawMinimap()) : o.drawMinimap(); };
  Sound.update = function () { return Q.on && player1 ? withVisibility(player1, true, () => oSound.call(Sound)) : oSound.call(Sound); };

  checkRaceEnd = function () {
    if (!Q.on) return o.checkRaceEnd();
    if (Q.online) {
      NQ().sync();                                         // on envoie notre état (et les bots si on est l'hôte)
      if (!NQ().host()) return;                            // seul l'hôte décide de la fin et de la grille
    }
    if (Q.ended) return;
    const allDone = cars.every((c) => c.finished);
    const drivers = cars.filter((c) => c.human || (c.remote && !c.isBot));   // pilotes humains (en ligne : tous les PC)
    if (Q.humansDoneAt === null && drivers.every((h) => h.finished)) {
      Q.humansDoneAt = gameTime;
      if (!allDone) toast(L("Lap complete: waiting for the other laps to finish…", "Tour terminé : on attend la fin des autres tours…"), "info", 3000);
    }
    if (allDone || (Q.humansDoneAt !== null && gameTime - Q.humansDoneAt > WAIT_AFTER_HUMANS) || gameTime > MAX_SESSION) {
      Q.ended = true;
      for (const c of cars) if (c.bot) estimate(c);
      if (Q.online) {                                      // grille envoyée à tous les PC
        const order = gridOrder();
        Q.grid = {
          order: order.map((c) => c.netId),
          times: order.map((c) => { const r = result(c); return r ? [r.t, r.v ? 1 : 0, c.qEst ? 1 : 0] : [null, 0, 0]; })
        };
        NQ().sendGrid(Q.grid);
      }
      setTimeout(() => Q.resolve && Q.resolve(), 1500);
    }
  };

  // En ligne : grille reçue de l'hôte
  window.Quali = {
    on: () => Q.on,
    netGrid(m) {
      Q.grid = m;
      if (!Q.on || Q.ended) return;                        // (pas encore en piste : lue au début de la session)
      Q.ended = true;
      setTimeout(() => Q.resolve && Q.resolve(), 1500);
    }
  };

  renderHud = function () {
    o.renderHud();
    if (!Q.on) return;
    raceTimeEl.textContent = L("QUALIFYING", "QUALIFICATIONS");
    for (const h of humans) {
      const pre = h.hudId;
      const pos = $(`#${pre}_pos`);
      if (pos) {
        const html = h.qValid && h.qTime !== null ? `${provisional(h.qTime)}<small>/${cars.length}</small>` : "Q";
        if (pos.innerHTML !== html) pos.innerHTML = html;
        pos.dataset.v = html;
      }
      const lap = $(`#${pre}_lap`);
      if (lap) lap.textContent = h.finished ? (h.qValid ? L("Qualified!", "Qualifié !") : L("Lap invalidated", "Tour invalidé")) : h.qArmed ? L("Flying lap", "Tour lancé") : L("Out lap", "Tour de lancement");
      const cur = $(`#${pre}_cur`);
      if (cur) {
        cur.textContent = h.finished ? fmt(h.qTime) : h.qArmed ? fmt(gameTime - h.lapStart) : "-:--.---";
        cur.style.color = h.qArmed && !h.qValid ? "#ff6b6b" : "";
      }
    }
  };

  // Classement en direct : la feuille des temps
  renderBoard = function () {
    if (!Q.on) return o.renderBoard();
    if (!boardEl) return;
    const list = gridOrder();
    const r0 = list[0] && result(list[0]);
    const best = r0 && r0.v ? r0.t : null;
    const rows = list.map((c, i) => {
      const r = result(c);
      let txt;
      if (!r) txt = c.qArmed || c.remote ? "en piste" : "lancement";
      else if (!r.v) txt = "×";
      else txt = i === 0 || best === null ? fmt(r.t) : "+" + ((r.t - best) / 1000).toFixed(3);
      return `<div class="brow${c.human ? " me" : ""}"><b>${i + 1}</b><i style="background:${c.color}"></i><span>${c.name}</span><em>${txt}</em></div>`;
    }).join("");
    boardEl.innerHTML = `<h2>${L("Qualifying", "Qualifications")}</h2>${rows}`;
  };

  /* ---------- Session de qualifications, puis grille de départ ---------- */
  countdown = async function () {
    if (!wanted()) return o.countdown();
    Q.online = isOnline();
    if (Q.online) {                                        // tout le monde a construit le circuit : départ commun des qualifs
      render(1);
      toast(L("Waiting for the other players…", "En attente des autres joueurs…"), "info", 4000);
      await NQ().waitGo();
    }
    await runQualifying();
    return Q.online ? NQ().lights() : o.countdown();
  };

  async function runQualifying() {
    Q.on = true; Q.ended = false; Q.humansDoneAt = null;
    if (!Q.online) Q.grid = null;
    Q.savedOpt = { ...OPT };
    Object.assign(OPT, { tyres: false, drs: false, penalties: false, collisions: false, ghost: false });   // même adhérence pour tous
    const f = flyingStart();
    for (const c of cars) placeFlying(c, f);
    computeStandings();
    lightsVisible = false; lightsOn = 0;
    render(1);
    await startLights(Q.online);                           // feux de départ, comme avant la course
    toast(L("Qualifying: one flying lap, cross the line to start the timer", "Qualifications : un tour lancé, franchis la ligne pour lancer le chrono"), "good", 3500);

    const done = new Promise((r) => { Q.resolve = r; });
    gameTime = 0; accumulator = 0; lastTs = 0; stepCount = 0;
    started = true;
    loopID = requestAnimationFrame(frame);
    if (Q.online && Q.grid) window.Quali.netGrid(Q.grid);  // grille arrivée avant le début de notre session
    await done;
    cancelAnimationFrame(loopID);
    started = false; paused = false;
    pauseOverlay.hidden = true;
    if (typeof stopRumble === "function") stopRumble();
    if (Sound.ac) Sound.master.gain.setTargetAtTime(0, Sound.ac.currentTime, 0.05);   // moteurs coupés pendant les résultats

    const order = Q.online && Q.grid ? applyNetGrid(Q.grid) : gridOrder();
    Q.grid = null;
    await showResults(order);

    Object.assign(OPT, Q.savedOpt);
    Q.on = false;
    rebuildGrid(order);
  }

  // Feux de départ des qualifs : 5 feux rouges puis extinction (attente fixe en ligne pour rester synchronisé)
  async function startLights(fixed) {
    lightsVisible = true;
    for (let n = 1; n <= 5; n++) {
      lightsOn = n;
      render(1);
      Sound.light();
      for (let k = 0; k < 16; k++) {
        for (const c of cars) {
          const rev = n >= 4 && k < 10 && (c.human || Math.random() < 0.02 || c.thr > 0.5);
          c.thr = rev ? 1 : 0;
          c.rpm += ((rev ? 0.8 + 0.1 * Math.sin(k + c.rank) : 0.3) - c.rpm) * 0.4;
        }
        Sound.update();
        await sleep(50);
      }
    }
    await sleep(fixed ? 900 : 500 + Math.random() * 900);
    lightsOn = 0;
    lightsVisible = false;
    for (const c of cars) { c.thr = 0; c.rpm = 0.3; }
    Sound.lightsOut();
    render(1);
  }

  // En ligne : ordre et temps décidés par l'hôte (voitures parties : retirées ; inconnues : en fond de grille)
  function applyNetGrid(g) {
    const order = [];
    g.order.forEach((id, i) => {
      const c = cars.find((q) => q.netId === id);
      if (!c || order.includes(c)) return;
      const t = g.times[i] || [null, 0, 0];
      c.qTime = t[0]; c.qValid = !!t[1]; c.qEst = !!t[2];
      order.push(c);
    });
    for (const c of cars) if (!order.includes(c)) { c.qTime = null; order.push(c); }
    return order;
  }

  function showResults(order) {
    return new Promise((resolve) => {
      const best = order[0] && order[0].qValid && order[0].qTime !== null ? order[0].qTime : null;
      const rows = order.map((c, i) => {
        let time;
        if (c.qTime === null) time = L("No time", "Pas de temps");
        else if (!c.qValid) time = `<s>${fmt(c.qTime)}</s> ×`;
        else time = (c.qEst ? "≈ " : "") + fmt(c.qTime);
        const gap = c.qValid && c.qTime !== null && best !== null && i > 0 ? "+" + ((c.qTime - best) / 1000).toFixed(3) : "";
        return `<tr class="${c.human ? "me" : ""}"><td>${i + 1}</td><td><span class="dot" style="background:${c.color}"></span>${c.name}</td><td>${time}</td><td>${gap}</td></tr>`;
      }).join("");
      const mine = humans.filter(Boolean).map((h) => `${humans.length > 1 ? h.name + L(": ", " : ") : L("You start ", "Tu pars ")}P${order.indexOf(h) + 1}`).join(" · ");
      const pole = order[0];
      results.innerHTML = `
        <h1>${L("Qualifying", "Qualifications")}</h1>
        <h2>Pole position${L(":", " :")} ${pole.name}${best !== null ? " — " + fmt(best) : ""}</h2>
        <p class="recordLine">${mine}</p>
        <div class="tableWrap"><table>
          <thead><tr><th>Pos.</th><th>${L("Driver", "Pilote")}</th><th>${L("Time", "Temps")}</th><th>${L("Gap", "Écart")}</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
        <p class="help">${L("× lap invalidated (off track) · ≈ estimated time (lap not completed)", "× tour invalidé (sortie de piste) · ≈ temps estimé (tour non terminé)")}</p>
        <button class="btn" id="qualiGo">${Q.online ? L("Ready to start", "Prêt pour le départ") : L("Go to the grid", "Aller sur la grille")}</button>
        <button class="btn ghostBtn" id="qualiMenu">${Q.online ? L("Leave the lobby", "Quitter le salon") : "Menu"}</button>
        ${Q.online ? `<p class="help" id="qualiWait">${L("Start when everyone is ready (30 s max).", "Départ quand tout le monde est prêt (au plus 30 s).")}</p>` : ""}`;
      gameBox.hidden = true;
      results.hidden = false;
      const go = $("#qualiGo");
      const close = () => { results.hidden = true; gameBox.hidden = false; resolve(); };
      if (Q.online) {
        NQ().waitGo(true).then(close);                     // le "go" de l'hôte / du serveur ferme l'écran pour tout le monde
        go.addEventListener("click", () => {
          go.disabled = true;
          NQ().ready();
          const w = $("#qualiWait"); if (w) w.textContent = L("Waiting for the other players…", "En attente des autres joueurs…");
        });
      } else go.addEventListener("click", close);
      $("#qualiMenu").addEventListener("click", () => location.reload());
      go.focus();
    });
  }

  // Nouvelles voitures (état neuf) dans l'ordre des qualifications : mêmes pilotes, mêmes livrées
  function rebuildGrid(order) {
    const diff = difficultyFor(readDiff());
    const oldHumans = humans.slice();
    const hs = [];
    cars = [];
    order.forEach((q, k) => {
      const row = Math.floor(k / 2), col = k % 2;
      const spot = gridSpot(-32 - row * 40 - col * 20, col === 0 ? -12 : 12);
      const car = createPlayer(spot.x, spot.y, spot.angle, q.img.src);
      car.img = q.img; car.sprite = q.sprite;
      car.name = q.name; car.color = q.color;
      if (q.skill !== undefined) car.skill = q.skill;
      if (q.carPerf) car.carPerf = q.carPerf;               // carrière : voiture de l'équipe
      if (q.careerId !== undefined) car.careerId = q.careerId;
      if (q.netId !== undefined) { car.netId = q.netId; car.remote = !!q.remote; car.isBot = q.isBot; }   // en ligne
      if (q.human) {
        car.human = true; car.bot = false;
        car.hudId = q.hudId;
        car.comp = car.nextComp = startTyre;
        hs[oldHumans.indexOf(q)] = car;
      } else if (q.bot) {                                  // bot conduit par ce PC (solo, ou hôte en ligne)
        car.human = false; car.bot = true;
        // même voiture qu'en qualifs (bonus du niveau, voiture de l'équipe en carrière)
        car.brain = makeBotBrain(q.brain ? q.brain.skill : (q.skill || 0.8), q.brain ? { ...diff, perf: q.brain.perf } : diff);
        planTyres(car, true);
      } else {                                             // voiture distante (autre joueur, ou bot de l'hôte)
        car.human = false; car.bot = false;
        car.comp = car.nextComp = 1;
      }
      car.tx = car.x; car.ty = car.y; car.ta = car.angle; car.since = 0;
      car.ti = spot.i;
      car.bay = k % PIT_BAYS;
      car.tyreGrip = COMPOUNDS[car.comp].grip;
      cars.push(car);
    });
    humans = hs.filter(Boolean);
    player1 = humans[0];
    player2 = humans[1] || null;
    if (views[0]) views[0].p = player1;
    if (views[1]) views[1].p = player2;
    // on efface les traces de la session
    skids.length = 0; skidPos = 0; particles.length = 0;
    for (const k of Object.keys(rankMemo)) delete rankMemo[k];
    gameTime = 0; stepCount = 0;
    for (const h of humans) {
      for (let i = 1; i <= 3; i++) { const e = $(`#${h.hudId}_s${i}`); if (e) { e.textContent = `S${i} --`; e.className = ""; } }
      const cur = $(`#${h.hudId}_cur`); if (cur) cur.style.color = "";
    }
    computeStandings();
  }
})();
