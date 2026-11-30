"use strict";

/* =========================================================
   Multijoueur en ligne (plusieurs PC)
   À charger APRÈS js/script.js (aucune modification de script.js n'est nécessaire).

   Principe : chaque PC simule SA voiture avec la vraie physique du jeu et envoie son état
   ~30 fois/s au serveur (server.js), qui le relaie aux autres. Les voitures des autres joueurs
   sont lissées et extrapolées. Les collisions sont calculées localement par chaque PC.
   Le départ est synchronisé : chacun construit le circuit, dit "prêt", puis les feux démarrent.
   ========================================================= */
(function () {
  const NET_SHARED = ["drs", "tyres", "penalties", "collisions"];   // réglages imposés par l'hôte (ils changent le jeu)
  const NET_PREFS_KEY = "f1race.net";
  const NET_COLORS = [COLORS.p1, COLORS.p2, ...BOT_COLORS];
  const ARROW_ALIAS = { ArrowUp: "keyw", ArrowDown: "keys", ArrowLeft: "keya", ArrowRight: "keyd" };

  const net = {
    ws: null, active: false, racing: false, id: 0, host: false, hostId: 0, room: "", name: "",
    players: [], order: [], names: {}, cfg: null, goResolve: null, goReceived: false, gone: new Set()
  };

  const $ = (s) => document.querySelector(s);
  const el = {
    name: $("#netName"), server: $("#netServer"), room: $("#netRoom"), msg: $("#netMsg"),
    create: $("#netCreate"), join: $("#netJoin"), box: $("#onlineBox"),
    lobby: $("#lobby"), title: $("#lobbyTitle"), list: $("#lobbyList"), hint: $("#lobbyHint"),
    start: $("#lobbyStart"), leave: $("#lobbyLeave")
  };
  if (!el.lobby || !el.create) return;                  // index.html sans la section "en ligne"

  const rd = (v, n) => Math.round(v * n) / n;
  const send = (obj) => { if (net.ws && net.ws.readyState === 1) net.ws.send(JSON.stringify(obj)); };

  /* ---------------------------------------------------------
     Menu : connexion, salon
     --------------------------------------------------------- */
  function netMsg(text, bad) {
    el.msg.textContent = text;
    el.msg.style.color = bad ? "#ff6b6b" : "";
  }
  function setNetButtons(enabled) { el.create.disabled = el.join.disabled = !enabled; }
  function cleanName(s) { return String(s || "").replace(/[^\wÀ-ÿ \-]/g, "").trim().slice(0, 12) || "Joueur"; }
  function randomRoom() {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)];
    return s;
  }
  const servedByHttp = /^https?:$/.test(location.protocol);
  function normalizeServer(v) {
    v = (v || "").trim() || (servedByHttp ? location.host : "localhost:3000");
    if (!/^wss?:\/\//i.test(v)) v = (location.protocol === "https:" ? "wss://" : "ws://") + v.replace(/^https?:\/\//i, "");
    return v;
  }
  function savePrefs() { storeSet(NET_PREFS_KEY, { name: net.name, server: el.server.value, room: net.room }); }
  function loadPrefs() {
    const p = storeGet(NET_PREFS_KEY, null) || {};
    el.name.value = p.name || "";
    el.server.value = p.server || "";
    el.room.value = p.room || "";
    el.server.placeholder = servedByHttp ? "(vide = ce serveur)" : "ex. 192.168.1.20:3000";
    if (servedByHttp && el.box) el.box.open = true;
  }

  function connect(create) {
    if (net.ws) return;
    const name = cleanName(el.name.value);
    el.name.value = name;
    let room = el.room.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
    if (!room) {
      if (!create) { netMsg("Entre le code du salon à rejoindre.", true); return; }
      room = randomRoom();
    }
    el.room.value = room;
    let ws;
    try { ws = new WebSocket(normalizeServer(el.server.value)); } catch (e) { netMsg("Adresse du serveur invalide.", true); return; }
    net.ws = ws;
    net.name = name;
    setNetButtons(false);
    netMsg("Connexion…");
    ws.onopen = () => ws.send(JSON.stringify({ t: "join", room, name, create }));
    ws.onmessage = onMessage;
    ws.onclose = () => {
      if (net.ws !== ws) return;                         // fermeture volontaire après une erreur
      if (!net.active) {
        net.ws = null;
        setNetButtons(true);
        netMsg("Connexion impossible : le serveur est-il lancé ? L'adresse est-elle correcte ?", true);
        return;
      }
      if (net.racing) {
        toast("Connexion au serveur perdue", "warn", 4000);
        for (const c of cars.slice()) if (c.remote) removeRemote(c.netId, true);
      } else {
        el.hint.textContent = "⚠️ Connexion au serveur perdue : clique sur « Quitter le salon ».";
        el.start.hidden = true;
      }
    };
  }

  function showLobby() {
    for (const sel of ["#onePlayer", "#twoPlayers", "#onlineBox"]) { const e = $(sel); if (e) e.hidden = true; }
    $("#botSelect").parentElement.hidden = true;         // pas de bots en ligne
    $("#diffSelect").parentElement.hidden = true;
    menuError.hidden = true;
    el.lobby.hidden = false;
    renderLobby();
  }

  function renderLobby() {
    el.title.textContent = "Salon " + net.room;
    el.list.textContent = "";
    net.players.forEach((p, i) => {
      const li = document.createElement("li");
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = NET_COLORS[i % NET_COLORS.length];
      li.append(dot, document.createTextNode((p.id === net.hostId ? "👑 " : "") + p.name + (p.id === net.id ? " (toi)" : "")));
      el.list.appendChild(li);
    });
    // seul l'hôte choisit les réglages de la course
    const ctrl = [lapSelect, weatherSelect, ...NET_SHARED.map((k) => $("#opt_" + k))];
    for (const c of ctrl) if (c) c.disabled = !net.host;
    el.start.hidden = !net.host;
    let hint = net.host
      ? "Tu es l'hôte : choisis les réglages ci-dessus, puis lance la course quand tout le monde est là."
      : "En attente de l'hôte… (les réglages sont ceux de l'hôte)";
    if (net.host && servedByHttp) hint += " Les autres peuvent ouvrir " + location.origin + " puis rejoindre le salon " + net.room + ".";
    el.hint.textContent = hint;
  }

  /* ---------- Réglages de l'hôte, partagés avec les autres joueurs ---------- */
  function gatherCfg() {
    readOptions();
    const opts = {};
    for (const k of NET_SHARED) opts[k] = !!OPT[k];
    return { laps: parseInt(lapSelect.value, 10) || 3, weather: weatherSelect.value, opts };
  }
  function applyCfg(cfg) {
    if (!cfg) return;
    net.cfg = cfg;
    lapSelect.value = String(cfg.laps);
    weatherSelect.value = cfg.weather;
    for (const k of NET_SHARED) { const c = $("#opt_" + k); if (c && cfg.opts) c.checked = !!cfg.opts[k]; }
    syncOptionUI();
    updateRecordInfo();
  }
  function sendCfg() { if (net.active && net.host && !net.racing) send({ t: "cfg", cfg: gatherCfg() }); }

  /* ---------------------------------------------------------
     Messages du serveur
     --------------------------------------------------------- */
  function onMessage(ev) {
    let m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    switch (m.t) {
      case "st": applyRemoteState(m); break;
      case "welcome":
        net.id = m.id; net.room = m.room; net.name = m.name || net.name; net.active = true;
        savePrefs();
        showLobby();
        break;
      case "players":
        net.players = m.players; net.hostId = m.host; net.host = m.host === net.id;
        renderLobby();
        if (net.host) sendCfg();                          // les nouveaux arrivants reçoivent les réglages
        break;
      case "cfg": if (!net.host) applyCfg(m.cfg); break;
      case "start": startOnline(m); break;
      case "go":
        net.goReceived = true;
        if (net.goResolve) { net.goResolve(); net.goResolve = null; }
        break;
      case "left": net.gone.add(m.id); removeRemote(m.id); break;
      case "err": {
        const w = net.ws;
        net.ws = null;
        netMsg(m.msg || "Erreur", true);
        setNetButtons(true);
        if (w) w.close();
        break;
      }
    }
  }

  function startOnline(m) {
    if (net.racing) return;
    net.racing = true;
    net.order = m.order;
    net.names = {};
    for (const p of m.players) net.names[p.id] = p.name;
    applyCfg(m.cfg);                                      // tours, ambiance, options communes : identiques pour tous
    $("#botSelect").value = "0";
    $("#restartBtn").hidden = true;                       // pas de "Recommencer" en ligne
    pauseOverlay.querySelector("h2").textContent = "Menu";
    pauseOverlay.querySelector("p").textContent = "La course continue pour les autres joueurs";
    startGame(1);
    timeTrial = false;                                    // pas de fantôme en ligne
  }

  /* ---------------------------------------------------------
     Voitures distantes
     --------------------------------------------------------- */
  function createOnlineField() {
    cars = []; humans = [];
    const order = net.order.filter((id) => !net.gone.has(id));
    order.forEach((id, k) => {
      const row = Math.floor(k / 2), col = k % 2;
      const spot = gridSpot(-32 - row * 40 - col * 20, col === 0 ? -12 : 12);
      const mine = id === net.id;
      const car = createPlayer(spot.x, spot.y, spot.angle, "img/car_2.png");
      car.human = mine; car.bot = false; car.remote = !mine; car.netId = id;
      car.name = mine ? net.name : (net.names[id] || "Joueur");
      car.color = NET_COLORS[k % NET_COLORS.length];
      car.ti = spot.i;
      car.bay = k;
      car.comp = car.nextComp = mine ? startTyre : 1;
      car.tyreGrip = COMPOUNDS[car.comp].grip;
      car.tx = car.x; car.ty = car.y; car.ta = car.angle; car.since = 0;
      const paint = () => { car.sprite = makeLivery(car.img, car.color); };   // chaque pilote a sa couleur
      if (car.img.complete && car.img.width) paint(); else car.img.addEventListener("load", paint);
      if (mine) { car.hudId = "p1"; humans.push(car); }
      cars.push(car);
    });
    player1 = humans[0];
    player2 = null;
    computeStandings();
  }

  function applyRemoteState(m) {
    const c = cars.find((q) => q.netId === m.id);
    if (!c || !Number.isFinite(m.x) || !Number.isFinite(m.y)) return;
    c.tx = m.x; c.ty = m.y; c.ta = m.a || 0;
    c.vx = m.vx || 0; c.vy = m.vy || 0; c.yawRate = m.yr || 0;
    c.since = 0;
    c.thr = m.th || 0; c.brk = m.bk || 0; c.skid = m.sk || 0;
    c.lap = m.lap || 0; c.sector = m.sec || 0;
    c.totalTime = m.tt || 0; c.penalty = m.pen || 0;
    c.bestLap = m.bl === undefined ? null : m.bl;
    c.lastLap = m.ll === undefined ? null : m.ll;
    if (m.cp !== undefined) c.comp = m.cp;
    c.wear = m.w || 0; c.pitStops = m.ps || 0;
    if (m.fin && !c.finished) toast(c.name + " · Arrivé !", "info", 2200);
    c.finished = !!m.fin;
  }

  // Entre deux messages : on avance avec la dernière vitesse connue et on lisse vers la position reçue
  function updateRemote(p) {
    p.since++;
    if (p.since > 15) { p.vx *= 0.92; p.vy *= 0.92; }
    p.tx += p.vx; p.ty += p.vy;
    if (p.since <= 15) p.ta += p.yawRate;
    if (Math.hypot(p.tx - p.x, p.ty - p.y) > 150) { p.x = p.tx; p.y = p.ty; p.angle = p.ta; }
    p.x += (p.tx - p.x) * 0.3;
    p.y += (p.ty - p.y) * 0.3;
    p.angle += wrapA(p.ta - p.angle) * 0.3;
    p.velocity = Math.hypot(p.vx, p.vy);
    const l = locate(p.x, p.y);
    if (l.i >= 0) { p.ti = l.i; p.zone = l.zone; }
  }

  function removeRemote(id, silent) {
    const i = cars.findIndex((c) => c.netId === id);
    if (i < 0) return;
    const c = cars[i];
    if (!silent) toast(c.name + " a quitté la course", "warn", 2500);
    c.left = true;
    if (!c.finished) cars.splice(i, 1);                   // un pilote arrivé garde sa place dans les résultats
    computeStandings();
  }

  function sendState() {
    const p = player1;
    send({
      t: "st",
      x: rd(p.x, 100), y: rd(p.y, 100), a: rd(p.angle, 1000), vx: rd(p.vx, 1000), vy: rd(p.vy, 1000), yr: rd(p.yawRate, 10000),
      th: rd(p.thr, 100), bk: rd(p.brk, 100), sk: rd(p.skid, 100),
      lap: p.lap, sec: p.sector, fin: p.finished ? 1 : 0, tt: Math.round(p.totalTime), pen: p.penalty,
      bl: p.bestLap, ll: p.lastLap, cp: p.comp, w: rd(p.wear, 100), ps: p.pitStops
    });
  }

  /* ---------------------------------------------------------
     Départ synchronisé
     --------------------------------------------------------- */
  function waitGo() {
    return new Promise((resolve) => {
      if (net.goReceived) return resolve();
      net.goResolve = resolve;
      send({ t: "ready" });
      setTimeout(resolve, 40000);                         // sécurité
    });
  }

  // Même séquence de feux que le jeu solo, mais avec une attente fixe avant l'extinction (identique pour tous)
  async function onlineCountdown() {
    lightsVisible = true;
    for (let n = 1; n <= 5; n++) {
      lightsOn = n;
      render(1);
      Sound.beep(440, 0.18, "square", 0.14);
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
    await sleep(900);
    lightsOn = 0;
    lightsVisible = false;
    for (const c of cars) { c.thr = 0; c.rpm = 0.3; }
    Sound.beep(880, 0.45, "square", 0.18);
    toast(weather === "rain" ? "Piste mouillée : prudence !" : weather === "night" ? "Course de nuit : phares allumés" : "Bonne course !", "good", 2600);
  }

  /* ---------------------------------------------------------
     Branchement sur le jeu (on enveloppe les fonctions de script.js)
     --------------------------------------------------------- */
  const o = {
    createField, buildHud, saveSettings, countdown, updatePlayer, updateAero, trackLimits, handleSectors,
    checkRaceEnd, togglePause, readInput, endRace, drawMinimap
  };

  createField = function (a, b, c) { return net.racing ? createOnlineField() : o.createField(a, b, c); };
  buildHud = function (prefix, name) { return o.buildHud(prefix, net.racing && prefix === "p1" ? net.name : name); };
  saveSettings = function () { if (!net.racing) o.saveSettings(); };         // la config de l'hôte ne remplace pas tes réglages
  countdown = async function () {
    if (!net.racing) return o.countdown();
    render(1);
    toast("En attente des autres joueurs…", "info", 4000);
    await waitGo();
    return onlineCountdown();
  };
  updatePlayer = function (p, controls, padIndex) { return p.remote ? updateRemote(p) : o.updatePlayer(p, controls, padIndex); };
  updateAero = function (p) { if (!p.remote) o.updateAero(p); };
  trackLimits = function (p) { if (!p.remote) o.trackLimits(p); };
  handleSectors = function (p, prefix) { if (!p.remote) o.handleSectors(p, prefix); };

  // Appelée à la fin de chaque mise à jour physique : on envoie notre état 30 fois/s et on décide de la fin de course
  checkRaceEnd = function () {
    if (!net.racing) return o.checkRaceEnd();
    if (stepCount % 2 === 0) sendState();
    if (!raceOver && cars.every((c) => c.finished)) { raceOver = true; raceOverAt = gameTime; }   // on attend tous les pilotes
  };

  // En ligne, le menu n'arrête pas la course
  togglePause = function () {
    if (!net.racing) return o.togglePause();
    if (!started || raceOver || !document.hasFocus()) return;      // (pas de menu qui s'ouvre quand on change de fenêtre)
    pauseOverlay.hidden = !pauseOverlay.hidden;
  };
  readInput = function (c, padIndex) {
    if (net.racing && !pauseOverlay.hidden) return { throttle: 0, brake: 0, steer: 0, analog: false };
    return o.readInput(c, padIndex);
  };

  endRace = function () {
    o.endRace();
    if (!net.racing) return;
    const replay = $("#replay");
    if (replay) replay.remove();                                   // pas de "Rejouer" : on repasse par le salon
    const toMenu = $("#toMenu");
    if (toMenu) { toMenu.textContent = "Retour au menu"; toMenu.focus(); }
    send({ t: "over" });
  };

  drawMinimap = function () {
    o.drawMinimap();
    if (!net.racing || !miniCanvas || !OPT.minimap) return;
    const mx = Math.round((canvas.width - miniInfo.MW) / 2);
    const my = canvas.height - miniInfo.MH - 8;
    for (const c of cars) {
      if (!c.remote) continue;
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(mx + miniInfo.ox + c.x * miniInfo.scale, my + miniInfo.oy + c.y * miniInfo.scale, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  /* ---------------------------------------------------------
     Interface
     --------------------------------------------------------- */
  // En ligne, les flèches fonctionnent aussi bien que WASD
  window.addEventListener("keydown", (e) => { if (net.racing && ARROW_ALIAS[e.code]) keys[ARROW_ALIAS[e.code]] = true; });
  window.addEventListener("keyup", (e) => { if (net.racing && ARROW_ALIAS[e.code]) keys[ARROW_ALIAS[e.code]] = false; });

  // Taper dans un champ texte ne doit pas déclencher les raccourcis du jeu (P, M, espace...)
  for (const input of [el.name, el.server, el.room]) {
    for (const type of ["keydown", "keyup"]) input.addEventListener(type, (e) => e.stopPropagation());
  }

  el.create.addEventListener("click", () => connect(true));
  el.join.addEventListener("click", () => connect(false));
  el.leave.addEventListener("click", () => location.reload());
  el.start.addEventListener("click", () => {
    el.start.disabled = true;
    send({ t: "start", cfg: gatherCfg() });
    setTimeout(() => { el.start.disabled = false; }, 5000);
  });

  // L'hôte renvoie ses réglages dès qu'il les change
  for (const c of [lapSelect, weatherSelect, ...NET_SHARED.map((k) => $("#opt_" + k))]) {
    if (c) c.addEventListener("change", sendCfg);
  }
  // "Tout activer / désactiver" : l'hôte partage le résultat, les autres reprennent les réglages de l'hôte
  for (const sel of ["#optAll", "#optNone"]) {
    const b = $(sel);
    if (b) b.addEventListener("click", () => setTimeout(() => {
      if (!net.active) return;
      if (net.host) sendCfg(); else if (net.cfg) applyCfg(net.cfg);
    }, 0));
  }

  loadPrefs();
})();