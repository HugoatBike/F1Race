"use strict";

/* =========================================================
   Multijoueur en ligne (plusieurs PC)
   À charger APRÈS js/script.js (aucune modification de script.js n'est nécessaire).

   Principe : chaque PC simule SA voiture avec la vraie physique du jeu et envoie son état
   ~30 fois/s au serveur (server.js), qui le relaie aux autres. Les voitures des autres joueurs
   sont lissées et extrapolées. Les collisions sont calculées localement par chaque PC.
   Le départ est synchronisé : chacun construit le circuit, dit "prêt", puis les feux démarrent.

   Bots : l'hôte les fait rouler (vraie physique + cerveau des bots de script.js) et envoie leurs
   états ~20 fois/s ; les autres PC les voient comme des voitures distantes.
   ========================================================= */
(function () {
  const NET_SHARED = ["drs", "tyres", "penalties", "collisions"];   // réglages imposés par l'hôte (ils changent le jeu)
  const NET_PREFS_KEY = "divebomb.net";
  const NET_COLORS = [COLORS.p1, COLORS.p2, ...BOT_COLORS];
  const ARROW_ALIAS = { ArrowUp: "keyw", ArrowDown: "keys", ArrowLeft: "keya", ArrowRight: "keyd" };

  const net = {
    ws: null, active: false, racing: false, id: 0, host: false, hostId: 0, room: "", name: "",
    players: [], order: [], names: {}, cfg: null, seed: 0, goResolve: null, goReceived: false, gone: new Set(),
    champ: null, champSeed: 0, champPick: [], pendingStart: null       // championnat en ligne (voir plus bas)
  };

  const $ = (s) => document.querySelector(s);
  const el = {
    name: $("#netName"), server: $("#netServer"), room: $("#netRoom"), msg: $("#netMsg"),
    create: $("#netCreate"), join: $("#netJoin"), box: $("#onlineBox"),
    lobby: $("#lobby"), title: $("#lobbyTitle"), list: $("#lobbyList"), hint: $("#lobbyHint"),
    start: $("#lobbyStart"), leave: $("#lobbyLeave"), assist: $("#netAssist"), assistInfo: $("#netAssistInfo"),
    champBox: $("#netChampBox"), champList: $("#netChampCircuits"), champStart: $("#netChampStart")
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
  function cleanName(s) { return String(s || "").replace(/[^\wÀ-ÿ \-]/g, "").trim().slice(0, 12) || L("Player", "Joueur"); }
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
    el.server.placeholder = servedByHttp ? L("(empty = this server)", "(vide = ce serveur)") : L("e.g. 192.168.1.20:3000", "ex. 192.168.1.20:3000");
    if (servedByHttp && el.box) el.box.open = true;
  }

  function connect(create) {
    if (net.ws) return;
    const name = cleanName(el.name.value);
    el.name.value = name;
    let room = el.room.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
    if (!room) {
      if (!create) { netMsg(L("Enter the code of the lobby to join.", "Entre le code du salon à rejoindre."), true); return; }
      room = randomRoom();
    }
    el.room.value = room;
    let ws;
    try { ws = new WebSocket(normalizeServer(el.server.value)); } catch (e) { netMsg(L("Invalid server address.", "Adresse du serveur invalide."), true); return; }
    net.ws = ws;
    net.name = name;
    setNetButtons(false);
    netMsg(L("Connecting… (the server may take up to a minute to wake up)", "Connexion… (le serveur peut mettre jusqu'à une minute à se réveiller)"));
    ws.onopen = () => ws.send(JSON.stringify({ t: "join", room, name, create, grid: readGridPref(), assist: ownAssist() }));
    ws.onmessage = onMessage;
    ws.onclose = () => {
      if (net.ws !== ws) return;                         // fermeture volontaire après une erreur
      if (!net.active) {
        net.ws = null;
        setNetButtons(true);
        netMsg(L("Can't connect: is the server running? Is the address correct?", "Connexion impossible : le serveur est-il lancé ? L'adresse est-elle correcte ?"), true);
        return;
      }
      if (net.racing) {
        toast(L("Connection to the server lost", "Connexion au serveur perdue"), "warn", 4000);
        for (const c of cars.slice()) if (c.remote) removeRemote(c.netId, true);
      } else {
        el.hint.textContent = L("Connection to the server lost: click “Leave the lobby”.", "Connexion au serveur perdue : clique sur « Quitter le salon ».");
        el.start.hidden = true;
      }
    };
  }

  function showLobby() {
    for (const sel of ["#playCard", "#onePlayer", "#twoPlayers", "#onlineBox", "#chronoBox", "#chronoBtn", "#freeBtn", "#champBtn", "#champBox"]) { const e = $(sel); if (e) e.hidden = true; }
    // les réglages des bots (nombre, niveau) restent visibles : seul l'hôte peut les modifier
    menuError.hidden = true;
    el.lobby.hidden = false;
    syncGridUI();                                         // (qualifications de l'hôte : la place choisie ne sert plus)
    renderLobby();
  }

  function renderLobby() {
    el.title.textContent = L("Lobby ", "Salon ") + net.room;
    el.list.textContent = "";
    net.players.forEach((p, i) => {
      const li = document.createElement("li");
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = NET_COLORS[i % NET_COLORS.length];
      const place = p.grid === undefined ? "" : p.grid ? " · P" + p.grid : L(" · random grid", " · grille aléatoire");   // place de départ voulue
      const aid = assistPolicy() < 0 && p.assist !== undefined ? ASSIST_TAG[p.assist] || "" : "";   // aide de chacun (si libre)
      li.append(dot, document.createTextNode(p.name + (p.id === net.id ? L(" (you)", " (toi)") : "") + (p.id === net.hostId ? L(" · host", " · hôte") : "") + place + aid));
      el.list.appendChild(li);
    });
    // seul l'hôte choisit les réglages de la course (y compris les bots)
    const ctrl = [circuitSelect, lapSelect, weatherSelect, botSelect, diffSelect, $("#qualiToggle"), $("#optAll"), $("#optNone"), ...NET_SHARED.map((k) => $("#opt_" + k))];
    for (const c of ctrl) if (c) c.disabled = !net.host;
    el.start.hidden = !net.host;
    let hint = net.host
      ? L("You're the host: pick the settings above (circuit, laps, bots…), then start the race when everyone is here.", "Tu es l'hôte : choisis les réglages ci-dessus (circuit, tours, bots…), puis lance la course quand tout le monde est là.")
      : L("Waiting for the host… (the host's settings are used)", "En attente de l'hôte… (les réglages sont ceux de l'hôte)");
    if (net.host && servedByHttp) hint += L(" Others can open ", " Les autres peuvent ouvrir ") + location.origin + L(" then join lobby ", " puis rejoindre le salon ") + net.room + ".";
    if (!net.host && net.missingCircuit) hint = missingMsg(net.missingCircuit);
    el.hint.textContent = hint;
    renderChampPicker();
    syncAssistUI();
  }

  /* ---------- Aide au virage : l'hôte décide (chacun choisit / personne / tout le monde) ---------- */
  const ASSIST_TAG = [L(" · no assist", " · sans aide"), L(" · partial assist", " · aide partielle"), L(" · full assist", " · aide complète")];
  // -1 = chacun choisit ; 0, 1, 2 = niveau imposé à tous
  function assistPolicy() {
    if (!net.active) return -1;
    if (net.host) return el.assist ? parseInt(el.assist.value, 10) : -1;
    return net.cfg && net.cfg.assist !== undefined ? net.cfg.assist : -1;      // (ancien hôte : chacun choisit)
  }
  readAssist = function () { const f = assistPolicy(); return f >= 0 ? f : ownAssist(); };
  function syncAssistUI() {
    const f = assistPolicy();
    if (el.assist) el.assist.disabled = !net.host;
    if (assistSelect) assistSelect.disabled = net.active && f >= 0;            // niveau imposé : ton réglage est ignoré
    if (el.assistInfo) el.assistInfo.textContent = !net.active ? ""
      : f < 0 ? L("Each player uses their own setting (“Settings” card).", "Chaque joueur utilise son propre réglage (carte « Réglages »).")
        : f === 0 ? L("Set by the host: nobody gets an assist.", "Imposé par l'hôte : personne n'a d'aide.")
          : L("Set by the host: ", "Imposé par l'hôte : ") + ASSIST_LABELS[f].toLowerCase() + L(" for everyone.", " pour tout le monde.");
    if (typeof updateAssistInfo === "function") updateAssistInfo();
  }

  /* ---------- Réglages de l'hôte, partagés avec les autres joueurs ---------- */
  function gatherCfg() {
    readOptions();
    const opts = {};
    for (const k of NET_SHARED) opts[k] = !!OPT[k];
    return {
      circuit: selectedCircuitId(), laps: readLaps(), weather: weatherSelect.value, opts,
      bots: readBots(), diff: readDiff(), assist: assistPolicy(),
      quali: !!($("#qualiToggle") && $("#qualiToggle").checked)       // qualifications avant la course (choix de l'hôte)
    };
  }
  function applyCfg(cfg) {
    if (!cfg) return;
    net.cfg = cfg;
    // circuit de l'hôte (vide = ancienne version de l'hôte, qui roule alors sur le circuit par défaut)
    const cid = cfg.circuit || DEFAULT_CIRCUIT;
    net.missingCircuit = CIRCUITS[cid] ? "" : cid;
    selectCircuit(CIRCUITS[cid] ? cid : DEFAULT_CIRCUIT);     // (change aussi de discipline : F1 / drift)
    lapSelect.value = String(cfg.laps);
    weatherSelect.value = cfg.weather;
    if (cfg.bots !== undefined) botSelect.value = String(cfg.bots);
    if (cfg.diff !== undefined) { diffSelect.value = botLevelOf(cfg.diff); updateDiffInfo(); }
    for (const k of NET_SHARED) { const c = $("#opt_" + k); if (c && cfg.opts) c.checked = !!cfg.opts[k]; }
    if (el.assist) el.assist.value = String(cfg.assist !== undefined ? cfg.assist : -1);
    const qt = $("#qualiToggle");
    if (qt) qt.checked = !!cfg.quali;                   // (sans "change" : ton propre réglage mémorisé n'est pas remplacé)
    syncGridUI();
    syncOptionUI();
    updateCircuitInfo();
    updateRecordInfo();
    renderLobby();
  }
  const missingMsg = (id) => L(`The host picked the circuit “${id}”, which your version of the game doesn't have: update the game (Ctrl+F5) before joining.`, `L'hôte a choisi le circuit « ${id} » que ta version du jeu ne connaît pas : mets le jeu à jour (Ctrl+F5) avant de rejoindre.`);
  function sendCfg() { if (net.active && net.host && !net.racing) send({ t: "cfg", cfg: gatherCfg() }); }

  /* ---------------------------------------------------------
     Messages du serveur
     --------------------------------------------------------- */
  function onMessage(ev) {
    let m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    switch (m.t) {
      case "st": applyRemoteState(m); break;
      case "bst": if (!net.host) applyBotStates(m.b); break;
      case "welcome":
        net.id = m.id; net.room = m.room; net.name = m.name || net.name; net.active = true;
        savePrefs();
        showLobby();
        break;
      case "players": {
        const wasHost = net.host;
        net.players = m.players; net.hostId = m.host; net.host = m.host === net.id;
        if (net.racing && net.host && !wasHost) takeOverBots();   // l'hôte est parti : on reprend les bots
        renderLobby();
        if (net.host && !wasHost && net.champ && !net.racing) renderChampResults();   // nouvel hôte : il peut lancer la suite
        if (net.host) sendCfg();                          // les nouveaux arrivants reçoivent les réglages
        break;
      }
      case "cfg": if (!net.host) applyCfg(m.cfg); break;
      case "champ":                                       // classement du championnat (calculé par l'hôte)
        if (!net.host && m.st) { net.champ = m.st; renderChampResults(); }
        break;
      case "start": startOnline(m); break;
      case "go":
        net.goReceived = true;
        if (net.goResolve) { net.goResolve(); net.goResolve = null; }
        break;
      case "qgrid":                                       // fin des qualifications : grille de l'hôte, puis 2e départ synchronisé
        net.goReceived = false; net.goResolve = null;
        if (window.Quali) window.Quali.netGrid(m);
        break;
      case "left": net.gone.add(m.id); removeRemote(m.id); break;
      case "err": {
        const w = net.ws;
        net.ws = null;
        netMsg(serverMsgL(m.msg) || L("Error", "Erreur"), true);
        setNetButtons(true);
        if (w) w.close();
        break;
      }
    }
  }

  function startOnline(m) {
    if (net.racing) { net.pendingStart = m; return; }      // on finit d'abord la course en cours (championnat)
    net.pendingStart = null;
    net.goReceived = false; net.goResolve = null;           // nouvelle course : nouveau départ synchronisé
    const cid = (m.cfg && m.cfg.circuit) || DEFAULT_CIRCUIT;
    if (!CIRCUITS[cid]) {                                 // pas le même circuit que l'hôte : on ne part pas sur un autre tracé
      const w = net.ws;
      net.ws = null; net.active = false;
      if (w) w.close();                                   // le serveur ne nous attend plus pour le départ
      el.start.hidden = true;
      el.hint.textContent = missingMsg(cid) + L(" Click “Leave the lobby”.", " Clique sur « Quitter le salon ».");
      return;
    }
    // championnat : on reprend (ou on commence) l'état ; les bots sont tirés avec la graine du championnat
    const ch = m.cfg && m.cfg.champ;
    if (ch) {
      const same = net.champ && net.champ.races.join() === ch.races.join() && ch.idx > 0;
      if (!same) net.champ = { races: ch.races.slice(), idx: 0, points: {}, colors: {}, history: [], done: false };
      net.champ.idx = ch.idx; net.champ.done = false; net.champ.gained = null;
      net.champSeed = ch.seed;
    } else net.champ = null;
    net.racing = true;
    net.order = m.order;
    net.seed = m.seed || 0;
    net.names = {}; net.grids = {};
    for (const p of m.players) { net.names[p.id] = p.name; net.grids[p.id] = p.grid === undefined ? HUMAN_GRID_POS + 1 : p.grid; }   // (ancien serveur : milieu de grille)
    applyCfg(m.cfg);                                      // tours, ambiance, bots, options communes : identiques pour tous
    $("#restartBtn").hidden = true;                       // pas de "Recommencer" en ligne
    pauseOverlay.querySelector("h2").textContent = "Menu";
    pauseOverlay.querySelector("p").textContent = L("The race goes on for the other players", "La course continue pour les autres joueurs");
    startGame(1);
    timeTrial = false;                                    // pas de fantôme en ligne
  }

  /* ---------------------------------------------------------
     Voitures distantes et bots
     --------------------------------------------------------- */
  // Liste des bots, identique sur tous les PC (même graine) : nom, couleur, niveau
  function botRoster(n, seed, spread) {
    const rnd = mulberry(seed || 1);
    const names = BOT_NAMES.slice();
    for (let i = names.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [names[i], names[j]] = [names[j], names[i]];
    }
    const list = [];
    for (let i = 0; i < n; i++) {
      const skill = clamp(1 - spread * (n > 1 ? i / (n - 1) : 0) + (rnd() - 0.5) * 0.12, 0.1, 1);
      list.push({ skill, name: names[i % names.length].slice(0, 3).toUpperCase(), color: BOT_COLORS[i % BOT_COLORS.length], key: skill + (rnd() - 0.5) * 0.1 });
    }
    list.sort((a, b) => b.key - a.key);
    list.forEach((b, i) => { b.netId = -1 - i; });        // identifiants négatifs : pas de conflit avec les joueurs
    return list;
  }

  function createOnlineField() {
    cars = []; humans = [];
    const order = net.order.filter((id) => !net.gone.has(id));
    const diff = difficultyFor(net.cfg && net.cfg.diff);
    const bots = botRoster((net.cfg && net.cfg.bots) || 0, net.champ ? net.champSeed : net.seed, diff.spread);   // championnat : mêmes bots à chaque course
    const total = order.length + bots.length;
    // place voulue par chaque joueur ; conflits et tirages au sort identiques sur tous les PC (même ordre, même graine)
    const prefs = order.map((id) => (net.grids && net.grids[id] !== undefined ? net.grids[id] : HUMAN_GRID_POS + 1));
    const owner = gridOwners(total, prefs, mulberry((net.seed ^ 0x5bd1e995) || 1));
    let bi = 0;
    for (let k = 0; k < total; k++) {
      const row = Math.floor(k / 2), col = k % 2;
      const spot = gridSpot(-32 - row * 40 - col * 20, col === 0 ? -12 : 12);
      const hi = owner[k];
      let car;
      if (hi >= 0) {
        const id = order[hi], mine = id === net.id;
        car = createPlayer(spot.x, spot.y, spot.angle, "img/car_2.png");
        car.human = mine; car.bot = false; car.remote = !mine; car.netId = id;
        car.name = mine ? net.name : (net.names[id] || L("Player", "Joueur"));
        car.color = NET_COLORS[hi % NET_COLORS.length];
        car.bay = k % PIT_BAYS;
        car.comp = car.nextComp = mine ? startTyre : 1;
        if (mine) { car.hudId = "p1"; humans.push(car); }
      } else {
        const b = bots[bi++];
        car = createPlayer(spot.x, spot.y, spot.angle, "img/car_2.png");
        car.human = false; car.isBot = true; car.netId = b.netId; car.skill = b.skill;
        car.name = b.name; car.color = b.color; car.bay = k % PIT_BAYS;
        car.bot = net.host;                                // seul l'hôte fait rouler les bots
        car.remote = !net.host;                            // les autres PC reçoivent leur position
        if (net.host) {
          car.brain = makeBotBrain(b.skill, diff);
          planTyres(car, true);                            // stratégie pneus (ai.js)
        } else {
          car.comp = car.nextComp = 1;
        }
      }
      car.ti = spot.i;
      car.tyreGrip = COMPOUNDS[car.comp].grip;
      car.tx = car.x; car.ty = car.y; car.ta = car.angle; car.since = 0;
      const paint = () => { car.sprite = makeLivery(car.img, car.color); };   // chaque pilote a sa couleur
      if (car.img.complete && car.img.width) paint(); else car.img.addEventListener("load", paint);
      cars.push(car);
    }
    player1 = humans[0];
    player2 = null;
    computeStandings();
  }

  // L'hôte envoie l'état de tous ses bots (~20 fois/s)
  function sendBots() {
    const b = [];
    for (const c of cars) {
      if (!c.isBot || c.remote) continue;
      b.push([c.netId, rd(c.x, 100), rd(c.y, 100), rd(c.angle, 1000), rd(c.vx, 1000), rd(c.vy, 1000), rd(c.yawRate, 10000),
        rd(c.thr, 100), rd(c.brk, 100), rd(c.skid, 100), c.lap, c.sector, c.finished ? 1 : 0, Math.round(c.totalTime), c.penalty,
        c.bestLap, c.lastLap, c.comp, rd(c.wear, 100), c.pitStops,
        driftScore(c), DRIFT ? driftOf(c).best : 0, DRIFT ? rd(driftOf(c).ang, 100) : 0]);
    }
    if (b.length) send({ t: "bst", b });
  }

  function applyBotStates(rows) {
    if (!Array.isArray(rows)) return;
    for (const r of rows) {
      const c = cars.find((q) => q.netId === r[0]);
      if (!c || !c.isBot || !c.remote) continue;
      applyRemoteState({
        id: r[0], x: r[1], y: r[2], a: r[3], vx: r[4], vy: r[5], yr: r[6], th: r[7], bk: r[8], sk: r[9],
        lap: r[10], sec: r[11], fin: r[12], tt: r[13], pen: r[14], bl: r[15], ll: r[16], cp: r[17], w: r[18], ps: r[19], ds: r[20], db: r[21], da: r[22]
      });
    }
  }

  // L'hôte est parti : le nouvel hôte reprend la conduite des bots à l'endroit où ils sont
  function takeOverBots() {
    const diff = difficultyFor(net.cfg && net.cfg.diff);
    for (const c of cars) {
      if (!c.isBot || !c.remote) continue;
      c.remote = false; c.bot = true;
      c.brain = makeBotBrain(c.skill, diff);
      c.px = c.x; c.py = c.y; c.pa = c.angle;
      c.lapStart = gameTime;
      c.tyreGrip = COMPOUNDS[c.comp].grip;
      planTyres(c, false);                                 // on reprend la stratégie avec les pneus actuels
    }
    toast(L("You're the new host: you're running the bots", "Tu es le nouvel hôte : tu fais rouler les bots"), "info", 3000);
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
    if (DRIFT) { c.score = m.ds || 0; driftOf(c).best = m.db || 0; driftOf(c).ang = m.da || 0; }
    if (m.fin && !c.finished && !c.isBot && !(window.Quali && window.Quali.on())) toast(c.name + L(" · Finished!", " · Arrivé !"), "info", 2200);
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
    const l = locate(p.x, p.y, p.ti);
    if (l.i >= 0) { p.ti = l.i; p.zone = l.zone; }
  }

  function removeRemote(id, silent) {
    const i = cars.findIndex((c) => c.netId === id);
    if (i < 0) return;
    const c = cars[i];
    if (!silent) toast(c.name + L(" left the race", " a quitté la course"), "warn", 2500);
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
      bl: p.bestLap, ll: p.lastLap, cp: p.comp, w: rd(p.wear, 100), ps: p.pitStops,
      ds: driftScore(p), db: DRIFT ? driftOf(p).best : 0, da: DRIFT ? rd(driftOf(p).ang, 100) : 0
    });
  }

  /* ---------------------------------------------------------
     Départ synchronisé
     --------------------------------------------------------- */
  function waitGo(noReady) {
    return new Promise((resolve) => {
      if (net.goReceived) return resolve();
      net.goResolve = resolve;
      if (!noReady) send({ t: "ready" });
      setTimeout(resolve, 40000);                         // sécurité
    });
  }

  // Même séquence de feux que le jeu solo, mais avec une attente fixe avant l'extinction (identique pour tous)
  async function onlineCountdown() {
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
        render(1);                                        // le repère de ta voiture s'anime
      }
    }
    for (let w = 900; w > 0; w -= 50) { await sleep(50); render(1); }
    lightsOn = 0;
    lightsVisible = false;
    for (const c of cars) { c.thr = 0; c.rpm = 0.3; }
    Sound.lightsOut();
    toast(weather === "rain" ? L("Wet track: take care!", "Piste mouillée : prudence !") : weather === "night" ? L("Night race: lights on", "Course de nuit : phares allumés") : L("Have a good race!", "Bonne course !"), "good", 2600);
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
    toast(L("Waiting for the other players…", "En attente des autres joueurs…"), "info", 4000);
    await waitGo();
    return onlineCountdown();
  };
  updatePlayer = function (p, controls, padIndex) { return p.remote ? updateRemote(p) : o.updatePlayer(p, controls, padIndex); };
  updateAero = function (p) { if (!p.remote) o.updateAero(p); };
  trackLimits = function (p) { if (!p.remote) o.trackLimits(p); };
  handleSectors = function (p, prefix) { if (!p.remote) o.handleSectors(p, prefix); };

  // Appelée à la fin de chaque mise à jour physique : on envoie notre état 30 fois/s (et les bots 20 fois/s si on est l'hôte)
  checkRaceEnd = function () {
    if (!net.racing) return o.checkRaceEnd();
    if (stepCount % 2 === 0) sendState();
    if (net.host && stepCount % 3 === 0) sendBots();
    // même règle qu'en solo : 30 s après l'arrivée du premier (ou dès que tout le monde, bots compris, a fini)
    o.checkRaceEnd();
  };

  // En ligne, le menu n'arrête pas la course
  togglePause = function () {
    if (!net.racing) return o.togglePause();
    if (!started || raceOver || !document.hasFocus()) return;      // (pas de menu qui s'ouvre quand on change de fenêtre)
    pauseOverlay.hidden = !pauseOverlay.hidden;
  };

  /* ---------- Fenêtre cachée (réduite, autre bureau, autre onglet) ----------
     Le navigateur arrête requestAnimationFrame quand la page est cachée : la course s'arrêtait chez ce joueur
     (et chez l'hôte : plus de bots pour les autres, chrono figé). En ligne, une horloge de Web Worker
     (pas ralentie en arrière-plan) fait alors tourner la boucle du jeu, en rattrapant le temps écoulé. */
  const BG_TICK = 1000 / 30;
  let bgClock = null;
  const racingNow = () => net.racing && started && !gameBox.hidden;   // (gameBox caché = course terminée)
  function bgStep(t) { frame(t); cancelAnimationFrame(loopID); }      // frame() redemande une image : inutile tant que c'est caché
  function bgFrame() {
    if (!document.hidden || !racingNow()) return;
    const now = performance.now();
    if (!lastTs) lastTs = now;
    for (let t = lastTs + 100; t < now && racingNow(); t += 100) bgStep(t);   // rattrapage par tranches de 0,1 s (MAX_FRAME_TIME)
    if (racingNow()) bgStep(now);
  }
  // Horloge : Web Worker 30 fois/s + filet de sécurité (minuterie normale, ralentie à ~1/s en arrière-plan,
  // mais bgFrame rattrape tout le temps écoulé : la course continue même si le Worker ne tourne pas)
  function startBgClock() {
    if (bgClock) return;
    const safety = setInterval(bgFrame, 1000);
    let w = null;
    try {
      const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${BG_TICK});`], { type: "text/javascript" }));
      w = new Worker(url);
      URL.revokeObjectURL(url);
      w.onmessage = bgFrame;
      w.onerror = () => { w.terminate(); w = null; };
    } catch (e) { w = null; }
    bgClock = { stop: () => { clearInterval(safety); if (w) w.terminate(); } };
  }
  function stopBgClock() { if (bgClock) { bgClock.stop(); bgClock = null; } }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (racingNow()) { startBgClock(); bgFrame(); }
      return;
    }
    stopBgClock();
    if (racingNow()) { cancelAnimationFrame(loopID); loopID = requestAnimationFrame(frame); }   // reprise normale, une seule boucle
  });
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
    if (toMenu) toMenu.textContent = L("Leave the lobby", "Quitter le salon");
    // on peut rester dans le salon : retour à l'écran du salon sans recharger la page (la connexion reste ouverte)
    const back = document.createElement("button");
    back.className = "btn ghostBtn"; back.id = "backLobby"; back.textContent = L("Back to the lobby", "Retour au salon");
    back.addEventListener("click", backToLobby);
    if (toMenu) toMenu.before(back); else results.appendChild(back);
    send({ t: "over" });
    net.racing = false;
    if (net.champ) {
      const sec = document.createElement("section");
      sec.className = "champSection"; sec.id = "netChampSec";
      back.before(sec);
      if (net.host) {                                     // l'hôte compte les points et les envoie à tous
        net.champ.gained = window.ChampUI.award(net.champ);
        send({ t: "champ", st: net.champ });
      }
      renderChampResults();
      window.ChampUI.layout();                            // course à gauche, championnat à droite
    }
    (toMenu || back).focus();
    if (net.pendingStart) { const m = net.pendingStart; setTimeout(() => startOnline(m), 400); }
  };

  /* ---------------------------------------------------------
     Championnat en ligne : l'hôte choisit les circuits, compte les points et lance chaque course.
     Les joueurs restent connectés au salon entre les courses (pas de rechargement de la page).
     --------------------------------------------------------- */
  function renderChampPicker() {
    if (!el.champBox) return;
    el.champBox.hidden = !net.host;
    if (!net.host) return;
    el.champList.textContent = "";
    let grp = null, col = null;                                   // un bloc de 3 colonnes par groupe
    for (const c of circuitList()) {
      if (circuitGroup(c) !== grp) { grp = circuitGroup(c); const h = document.createElement("div"); h.className = "champSep"; h.textContent = grp; el.champList.appendChild(h); col = document.createElement("div"); col.className = "champCols"; el.champList.appendChild(col); }
      const b = document.createElement("button");
      b.type = "button";
      const n = net.champPick.indexOf(c.id);
      b.className = "champChip" + (n >= 0 ? " on" : "");
      b.innerHTML = (n >= 0 ? `<i>${n + 1}</i>` : "<i>+</i>") + `<span></span><small>${c.length}</small>`;
      b.querySelector("span").textContent = c.name;
      b.title = c.name;
      b.addEventListener("click", () => {
        const k = net.champPick.indexOf(c.id);
        if (k >= 0) net.champPick.splice(k, 1); else net.champPick.push(c.id);   // chaque circuit une seule fois
        renderChampPicker();
      });
      col.appendChild(b);
      col.style.gridTemplateRows = `repeat(${Math.ceil(col.children.length / 3)}, auto)`;   // remplissage colonne par colonne
    }
    const n = net.champPick.length;
    el.champStart.disabled = !n;
    el.champStart.textContent = n ? `${L("Start the championship", "Lancer le championnat")} (${n} ${L("race", "course")}${n > 1 ? "s" : ""})` : L("Pick at least 1 circuit", "Choisis au moins 1 circuit");
  }

  // l'hôte lance la course numéro idx du championnat (circuit imposé, mêmes réglages pour tous)
  function launchChampRace(races, idx, seed) {
    if (!net.host) return;
    selectCircuit(races[idx]);
    const cfg = gatherCfg();
    cfg.champ = { races, idx, seed };
    send({ t: "start", cfg });
  }

  function renderChampResults() {
    const sec = $("#netChampSec");
    if (!sec || !net.champ) return;
    if (!net.champ.gained) { sec.innerHTML = `<p class="help">${L("The host is computing the standings…", "Calcul du classement par l'hôte…")}</p>`; return; }
    sec.innerHTML = window.ChampUI.html(net.champ, net.champ.gained, net.name);
    const s = net.champ;
    if (s.done) return;
    const nextName = (CIRCUITS[s.races[s.idx]] || {}).name || s.races[s.idx];
    if (net.host) {
      const b = document.createElement("button");
      b.className = "btn"; b.id = "champNext";
      b.textContent = `${L("Race", "Course")} ${s.idx + 1} / ${s.races.length}${L(":", " :")} ${nextName}`;
      b.addEventListener("click", () => { b.disabled = true; launchChampRace(s.races, s.idx, net.champSeed); setTimeout(() => { b.disabled = false; }, 5000); });
      sec.appendChild(b);
      b.focus();
    } else {
      const p = document.createElement("p");
      p.className = "help";
      p.textContent = L(`Waiting for the host for race ${s.idx + 1} / ${s.races.length}: ${nextName}…`, `En attente de l'hôte pour la course ${s.idx + 1} / ${s.races.length} : ${nextName}…`);
      sec.appendChild(p);
    }
  }

  // retour à l'écran du salon, sans couper la connexion
  function backToLobby() {
    results.hidden = true;
    gameBox.hidden = true;
    menu.hidden = false;
    if (net.champ && net.champ.done) net.champ = null;
    pauseOverlay.querySelector("h2").textContent = "Pause";
    showLobby();
    if (typeof drawCircuitPreview === "function") drawCircuitPreview();
  }

  drawMinimap = function () {
    o.drawMinimap();
    if (!net.racing || !miniCanvas || !OPT.minimap) return;
    const mx = Math.round((canvas.width - miniInfo.MW) / 2);
    const my = canvas.height - miniInfo.MH - 8;
    for (const c of cars) {
      if (!c.remote || c.gone) continue;
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(mx + miniInfo.ox + c.x * miniInfo.scale, my + miniInfo.oy + c.y * miniInfo.scale, c.isBot ? 2.5 : 3.5, 0, Math.PI * 2);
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
  for (const input of [el.name, el.server, el.room, botSelect, lapSelect, gridSelect]) {
    for (const type of ["keydown", "keyup"]) input.addEventListener(type, (e) => e.stopPropagation());
  }

  el.create.addEventListener("click", () => connect(true));
  el.join.addEventListener("click", () => connect(false));
  el.leave.addEventListener("click", () => location.reload());
  if (el.champStart) el.champStart.addEventListener("click", () => {
    if (!net.host || !net.champPick.length) return;
    el.champStart.disabled = true;
    launchChampRace(net.champPick.slice(), 0, (Math.random() * 2147483647) | 0);
    setTimeout(() => renderChampPicker(), 5000);
  });
  el.start.addEventListener("click", () => {
    el.start.disabled = true;
    send({ t: "start", cfg: gatherCfg() });
    setTimeout(() => { el.start.disabled = false; }, 5000);
  });

  // Place de départ : réglage personnel (pas imposé par l'hôte), envoyé au serveur dès qu'il change
  const sendGrid = () => { if (net.active && !net.racing) send({ t: "pref", grid: readGridPref(), assist: ownAssist() }); };
  for (const c of [gridSelect, gridRandom]) if (c) { c.addEventListener("change", sendGrid); c.addEventListener("input", sendGrid); }
  if (assistSelect) assistSelect.addEventListener("change", sendGrid);          // ton aide au virage (affichée dans le salon)
  if (el.assist) el.assist.addEventListener("change", () => { sendCfg(); renderLobby(); });   // l'hôte change la règle des aides

  // L'hôte renvoie ses réglages dès qu'il les change
  for (const c of [circuitSelect, lapSelect, weatherSelect, botSelect, diffSelect, $("#qualiToggle"), ...NET_SHARED.map((k) => $("#opt_" + k))]) {
    if (c) c.addEventListener("change", sendCfg);
    if (c === lapSelect || c === botSelect || c === diffSelect) c.addEventListener("input", sendCfg);
  }
  // L'hôte passe de la F1 au drift (ou l'inverse) : le circuit et la liste du championnat changent
  window.addEventListener("disciplinechange", () => {
    net.champPick = [];
    if (net.active && net.host && !net.racing) { sendCfg(); renderChampPicker(); }
  });
  // "Tout activer / désactiver" : l'hôte partage le résultat, les autres reprennent les réglages de l'hôte
  for (const sel of ["#optAll", "#optNone"]) {
    const b = $(sel);
    if (b) b.addEventListener("click", () => setTimeout(() => {
      if (!net.active) return;
      if (net.host) sendCfg(); else if (net.cfg) applyCfg(net.cfg);
    }, 0));
  }

  // Qualifications en ligne (js/qualifying.js) : synchronisation avec les autres PC
  window.NetQ = {
    locked: () => net.active && !net.host,                // invité d'un salon : c'est l'hôte qui choisit la discipline
    quali: () => !!(net.racing && net.cfg && net.cfg.quali),
    host: () => net.host,
    waitGo,                                               // waitGo(true) : attend le "go" sans dire "prêt"
    ready: () => send({ t: "ready" }),
    lights: onlineCountdown,
    sync() {                                              // états envoyés pendant les qualifications (comme en course)
      if (stepCount % 2 === 0) sendState();
      if (net.host && stepCount % 3 === 0) sendBots();
    },
    sendGrid(g) {                                         // (l'hôte ne reçoit pas son propre "qgrid" : il attend lui aussi le 2e "go")
      net.goReceived = false; net.goResolve = null;
      send({ t: "qgrid", order: g.order, times: g.times });
    }
  };

  loadPrefs();
})();