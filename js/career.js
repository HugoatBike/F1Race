"use strict";

/* =========================================================
   MODE CARRIÈRE (2e onglet du menu) : la saison 2027 complète ou une partie
   À charger APRÈS js/qualifying.js (on enveloppe les fonctions du jeu, comme les autres modes).

   - on choisit les Grands Prix, puis son pilote : un pilote de la grille, ou son propre pilote
     (nom, numéro) qui prend la place d'un pilote de la grille
   - les bots sont les pilotes de la saison (js/career-data.js), chacun dans la voiture de son équipe
   - qualifications obligatoires ; tours, niveau des bots, aides, ambiance et pneus choisis avant chaque GP
   - points F1 (25-18-15-12-10-8-6-4-2-1) : championnat pilotes et constructeurs
   - points R&D selon le résultat : améliorations immédiates de la voiture (aéro, moteur, châssis)
     pour toute l'équipe ; les équipes rivales progressent aussi un peu à chaque GP
   - la carrière est sauvegardée dans le navigateur (pas de compte) : on la reprend quand on veut
   ========================================================= */
(function () {
  const $ = (s) => document.querySelector(s);
  const col = $("#careerCol"), tabs = $("#menuTabs"), wide = $("#careerWide");
  const side = $("#careerSide"), top = $("#careerTop");   // colonne de droite (classements) et bande du haut (sauvegardes)
  if (!col || !tabs || typeof CAREER_TEAMS === "undefined") return;

  // 3 emplacements de sauvegarde (une carrière chacun) ; SLOT_KEY = emplacement utilisé
  const SLOTS = 3, SLOT_KEY = "divebomb.careerSlot", OLD_KEY = "divebomb.career", TAB_KEY = "divebomb.menuTab";
  const keyOf = (n) => "divebomb.career." + n;
  const POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  const FULL_SEASON = 24;                                   // référence pour les points R&D (saison complète)
  // Voiture : niveau sur 100 -> multiplicateur (85 = voiture de base du jeu)
  const STAT_REF = 85, STAT_K = 0.0015, STAT_MAX = 100;
  // R&D : chaque amélioration donne +UPG_STEP ; le prix augmente à chaque amélioration du même domaine
  const UPG_STEP = 2, UPG_COST0 = 40, UPG_COST_INC = 10;
  const RD_BASE = 10, RD_RANGE = 50, RD_FASTEST = 5;        // points R&D : 60 pour une victoire, 10 pour la dernière place
  const RIVAL_DEV = 0.5;                                    // progrès max d'une équipe rivale par domaine et par GP
  const RATING_TOP = 0.98, RATING_SPAN = 0.20;              // talent des pilotes -> niveau des bots
  const MIN_PIT_LAPS = typeof TYRE_RULE_LAPS !== "undefined" ? TYRE_RULE_LAPS : 5;
  const AREAS = [
    { id: "aero", name: L("Aerodynamics", "Aérodynamique"), help: L("downforce: fast corners", "appui : virages rapides") },
    { id: "engine", name: L("Engine", "Moteur"), help: L("acceleration, top speed", "accélération, vitesse de pointe") },
    { id: "chassis", name: L("Chassis", "Châssis"), help: L("grip: slow corners, braking", "adhérence : virages lents, freinages") }
  ];
  const TEAM = Object.fromEntries(CAREER_TEAMS.map((t) => [t.id, t]));

  const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  // ancienne sauvegarde unique -> emplacement 1
  if (!storeGet(keyOf(1), null) && storeGet(OLD_KEY, null)) {
    storeSet(keyOf(1), storeGet(OLD_KEY, null));
    try { localStorage.removeItem(OLD_KEY); } catch (e) { /* ignore */ }
  }
  let slot = clamp(parseInt(storeGet(SLOT_KEY, 1), 10) || 1, 1, SLOTS);
  const load = (n = slot) => storeGet(keyOf(n), null);
  const save = (s) => storeSet(keyOf(slot), s);
  const clear = () => { try { localStorage.removeItem(keyOf(slot)); } catch (e) { /* ignore */ } };
  // Niveau des voitures à un instant : { c: circuit (null = départ), t: { équipe: [aéro, moteur, châssis] } }
  const snap = (teams, c) => ({ c, t: Object.fromEntries(Object.entries(teams).map(([id, t]) => [id, [t.aero, t.engine, t.chassis]])) });
  const statMult = (v) => 1 + (v - STAT_REF) * STAT_K;
  const teamAvg = (t) => (t.aero + t.engine + t.chassis) / 3;
  const circuitName = (id) => (CIRCUITS[id] || {}).name || id;
  const rdScale = (s) => clamp(Math.sqrt(FULL_SEASON / s.races.length), 1, 3);   // saison courte : R&D plus rapide
  const upgCost = (t, a) => UPG_COST0 + UPG_COST_INC * (t.upg[a] || 0);
  const defaultWeather = (id) => (CAREER_NIGHT_RACES.includes(id) ? "night" : "day");
  const drv = (s, id) => s.drivers.find((d) => d.id === id);
  const myTeamId = (s) => drv(s, s.me).team;

  let active = false, launching = false;

  /* ---------------------------------------------------------
     Onglets du menu : course rapide / carrière
     --------------------------------------------------------- */
  function setTab(t) {
    const career = t === "career";
    menu.classList.toggle("careerTab", career);
    for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.tab === t));
    try { localStorage.setItem(TAB_KEY, t); } catch (e) { /* ignore */ }
    if (career) render();
    else if (typeof updateCircuitInfo === "function") updateCircuitInfo();   // l'aperçu du circuit se redessine
  }
  for (const b of tabs.querySelectorAll("button")) b.addEventListener("click", () => {
    const was = menu.classList.contains("careerTab");
    setTab(b.dataset.tab);
    if (!was && b.dataset.tab === "career") playIntro(false);
  });

  /* ---------------------------------------------------------
     Intro animée (js/career-intro.js) : en ouvrant l'onglet (1 fois par session) et à chaque nouvelle carrière
     --------------------------------------------------------- */
  const INTRO_KEY = "divebomb.careerIntroSeen";
  function playIntro(isNew) {
    if (typeof CareerIntro === "undefined") return;
    if (!isNew) {
      try { if (sessionStorage.getItem(INTRO_KEY)) return; sessionStorage.setItem(INTRO_KEY, "1"); } catch (e) { return; }
    }
    const s = load();
    if (!s || !s.v) {
      return CareerIntro.play({
        color: "#d62828", colors: CAREER_TEAMS.map((t) => t.color),
        kicker: L(`${CAREER_SEASON} Career`, `Carrière ${CAREER_SEASON}`),
        name: L("Your seat is waiting", "Ton baquet t'attend"),
        info: L(`${CAREER_TEAMS.length} teams · ${CAREER_DRIVERS.length} drivers · pick your seat`, `${CAREER_TEAMS.length} écuries · ${CAREER_DRIVERS.length} pilotes · choisis ton baquet`)
      });
    }
    const me = drv(s, s.me), t = TEAM[me.team];
    const th = (n) => (LANG === "fr" ? n + (n === 1 ? "er" : "e") : ordL(n));
    const place = driverStandings(s).findIndex((x) => x.d.id === s.me) + 1;
    const carRank = Object.entries(s.teams).sort((a, b) => teamAvg(b[1]) - teamAvg(a[1])).findIndex(([id]) => id === me.team) + 1;
    let kicker = L(`${s.season} season`, `Saison ${s.season}`), info;
    if (s.idx === 0) {
      if (isNew) kicker = L(`Welcome to ${t.name}`, `Bienvenue chez ${t.name}`) + " · " + kicker;
      info = L(`${s.races.length} Grand${s.races.length > 1 ? "s" : ""} Prix · car #${carRank} of ${CAREER_TEAMS.length} · first up: ${circuitName(s.races[0])}`,
        `${s.races.length} Grand${s.races.length > 1 ? "s" : ""} Prix · voiture n°${carRank} sur ${CAREER_TEAMS.length} · premier GP : ${circuitName(s.races[0])}`);
    } else if (s.done) {
      info = L(`Season over · ${th(place)} with ${s.points[s.me]} pts`, `Saison terminée · ${th(place)} avec ${s.points[s.me]} pts`);
    } else {
      kicker += ` · GP ${s.idx + 1}/${s.races.length}`;
      info = L(`${th(place)} in the championship · ${s.points[s.me]} pts · next: ${circuitName(s.races[s.idx])}`,
        `${th(place)} au championnat · ${s.points[s.me]} pts · prochain GP : ${circuitName(s.races[s.idx])}`);
    }
    CareerIntro.play({ color: t.color, kicker, number: me.number, team: t.name, name: me.name, info, livery: t.color });
  }

  /* ---------------------------------------------------------
     Nouvelle carrière : choix des GP et du pilote
     --------------------------------------------------------- */
  const setup = { races: circuitList("f1").filter((c) => SEASON_ORDER.includes(c.id)).map((c) => c.id), mode: "pick", seat: "ver", name: "", num: "" };

  function codeFor(name, taken) {
    const words = name.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z ]/g, "").trim().split(/\s+/);
    let base = (words[words.length - 1] || "MOI").slice(0, 3).padEnd(3, "X");
    if (!taken.includes(base)) return base;
    for (let i = 2; i < 10; i++) if (!taken.includes(base.slice(0, 2) + i)) return base.slice(0, 2) + i;
    return "MOI";
  }

  function newCareer() {
    const teams = {};
    for (const t of CAREER_TEAMS) teams[t.id] = { aero: t.aero, engine: t.engine, chassis: t.chassis, upg: { aero: 0, engine: 0, chassis: 0 } };
    const drivers = CAREER_DRIVERS.map((d) => ({ ...d }));
    let me = setup.seat;
    if (setup.mode === "own") {
      const i = drivers.findIndex((d) => d.id === setup.seat);
      const rep = drivers[i];
      const name = setup.name.trim();
      drivers[i] = {
        id: "me", name, number: parseInt(setup.num, 10), team: rep.team, rating: rep.rating, replaced: rep.name,
        code: codeFor(name, drivers.filter((d, k) => k !== i).map((d) => d.code))
      };
      me = "me";
    }
    const order = circuitList("f1").map((c) => c.id);
    const races = setup.races.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const s = {
      v: 1, season: CAREER_SEASON, races, idx: 0, me, teams, drivers, rd: 0, history: [], done: false, perf: [snap(teams, null)],
      points: Object.fromEntries(drivers.map((d) => [d.id, 0])),
      cpoints: Object.fromEntries(CAREER_TEAMS.map((t) => [t.id, 0])),
      next: { laps: MIN_PIT_LAPS, diff: readDiff(), assist: ownAssist(), tyre: 1, weather: defaultWeather(races[0]) }
    };
    return s;
  }

  // Erreur bloquante du formulaire (ou "" si tout est bon)
  function setupError() {
    if (!setup.races.length) return L("Pick at least 1 Grand Prix.", "Choisis au moins 1 Grand Prix.");
    if (setup.mode !== "own") return "";
    const name = setup.name.trim();
    if (name.length < 2) return L("Give your driver a name (2 letters minimum).", "Donne un nom à ton pilote (2 lettres minimum).");
    const n = parseInt(setup.num, 10);
    if (!(n >= 1 && n <= 99)) return L("Pick a number between 1 and 99.", "Choisis un numéro entre 1 et 99.");
    const owner = CAREER_DRIVERS.find((d) => d.number === n && d.id !== setup.seat);
    if (owner) return L(`Number ${n} is already taken by ${owner.name}.`, `Le numéro ${n} est déjà pris par ${owner.name}.`);
    return "";
  }

  function renderSetup() {
    const order = circuitList("f1");
    const groups = [];
    for (const c of order) {
      const g = circuitGroup(c);
      if (!groups.length || groups[groups.length - 1].g !== g) groups.push({ g, list: [] });
      groups[groups.length - 1].list.push(c);
    }
    const sorted = order.map((c) => c.id).filter((id) => setup.races.includes(id));
    const chips = groups.map(({ g, list }) => `<div class="champSep">${esc(g)}</div><div class="champCols" style="grid-template-rows:repeat(${Math.ceil(list.length / 3)},auto)">${list.map((c) => {
      const n = sorted.indexOf(c.id);
      return `<button type="button" class="champChip${n >= 0 ? " on" : ""}" data-gp="${c.id}" title="${esc(c.name)} (${esc(c.length)})"><i>${n >= 0 ? n + 1 : "+"}</i><span>${esc(c.name)}</span><small>${esc(c.length)}</small></button>`;
    }).join("")}</div>`).join("");

    const seats = CAREER_TEAMS.map((t) => `<optgroup label="${esc(t.name)}">${CAREER_DRIVERS.filter((d) => d.team === t.id)
      .map((d) => `<option value="${d.id}"${d.id === setup.seat ? " selected" : ""}>#${d.number} ${esc(d.name)}</option>`).join("")}</optgroup>`).join("");
    const seat = CAREER_DRIVERS.find((d) => d.id === setup.seat);
    const team = TEAM[seat.team];
    const rank = CAREER_TEAMS.slice().sort((a, b) => teamAvg(b) - teamAvg(a)).indexOf(team) + 1;
    const err = setupError();

    col.innerHTML = `
      <section class="card">
        <h3 class="cardTitle">${ico("helmet")} ${L("New career — your driver", "Nouvelle carrière — ton pilote")}</h3>
        <div class="field">
          <label class="opt"><input type="radio" name="cMode" value="pick"${setup.mode === "pick" ? " checked" : ""} /> ${L("Drive a driver from the grid", "Piloter un pilote de la grille")}</label>
          <label class="opt"><input type="radio" name="cMode" value="own"${setup.mode === "own" ? " checked" : ""} /> ${L("Create my driver (replaces a driver)", "Créer mon pilote (il remplace un pilote)")}</label>
        </div>
        <div class="field">
          <label for="cSeat">${setup.mode === "own" ? L("Replaced driver", "Pilote remplacé") : L("Driver", "Pilote")}</label>
          <select id="cSeat">${seats}</select>
        </div>
        <div class="fieldPair" ${setup.mode === "own" ? "" : "hidden"}>
          <div class="field"><label for="cName">${L("Name", "Nom")}</label><input type="text" id="cName" maxlength="20" autocomplete="off" placeholder="${L("First Last", "Prénom Nom")}" value="${esc(setup.name)}" /></div>
          <div class="field"><label for="cNum">${L("Number", "Numéro")}</label><input type="number" id="cNum" min="1" max="99" step="1" inputmode="numeric" placeholder="1-99" value="${esc(setup.num)}" /></div>
        </div>
        <div class="cTeamInfo">
          <span class="dot" style="background:${team.color}"></span><b>${esc(team.name)}</b> · ${L(`car #${rank} of ${CAREER_TEAMS.length} at the start`, `voiture n°${rank} sur ${CAREER_TEAMS.length} au départ`)}
          ${statBars(team, null)}
        </div>
        <p class="help cSummary">${L(`${setup.races.length} Grand${setup.races.length > 1 ? "s" : ""} Prix selected (list on the right)`, `${setup.races.length} Grand${setup.races.length > 1 ? "s" : ""} Prix choisi${setup.races.length > 1 ? "s" : ""} (liste à droite)`)}</p>
        <button type="button" id="cStart"${err ? " disabled" : ""}>${L("Start the career", "Lancer la carrière")}</button>
        <p class="help" id="cMsg">${err ? esc(err) : L("Qualifying is mandatory. Before each GP: laps, bot skill, assists, conditions and tyres. Your career is saved in this browser.", "Qualifications obligatoires. Avant chaque GP : tours, niveau des bots, aides, ambiance et pneus. Ta carrière est sauvegardée dans ce navigateur.")}</p>
      </section>`;
    side.innerHTML = `
      <section class="card">
        <h3 class="cardTitle">${ico("calendar")} ${L(`Grands Prix — ${CAREER_SEASON} season`, `Grands Prix — saison ${CAREER_SEASON}`)}</h3>
        <div class="field">
          <label>Grands Prix <small>(${L(`${setup.races.length} selected, in calendar order`, `${setup.races.length} choisi${setup.races.length > 1 ? "s" : ""}, dans l'ordre du calendrier`)})</small></label>
          <div class="optBtns">
            <button type="button" data-preset="season">${L("Full season", "Saison complète")}</button>
            <button type="button" data-preset="half">${L("Half season (12)", "Mi-saison (12)")}</button>
            <button type="button" data-preset="none">${L("None", "Aucun")}</button>
          </div>
          <div class="champGrid" id="cGpList">${chips}</div>
        </div>
      </section>`;

    top.innerHTML = slotsHtml();
    bindSlots();
    if (wide) wide.innerHTML = "";
    side.querySelectorAll("[data-gp]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.gp, k = setup.races.indexOf(id);
      if (k >= 0) setup.races.splice(k, 1); else setup.races.push(id);
      renderSetup();
    }));
    side.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
      const season = order.map((c) => c.id).filter((id) => SEASON_ORDER.includes(id));
      setup.races = b.dataset.preset === "season" ? season : b.dataset.preset === "half" ? season.slice(0, 12) : [];
      renderSetup();
    }));
    col.querySelectorAll("input[name=cMode]").forEach((r) => r.addEventListener("change", () => { setup.mode = r.value; renderSetup(); }));
    $("#cSeat").addEventListener("change", (e) => { setup.seat = e.target.value; renderSetup(); });
    // nom / numéro : on met juste à jour le message et le bouton (sans tout redessiner : le curseur reste en place)
    const refresh = () => {
      const e = setupError();
      $("#cStart").disabled = !!e;
      $("#cMsg").textContent = e || L("Ready! Your car and teammate are those of the chosen team.", "Prêt ! Ta voiture et ton coéquipier sont ceux de l'équipe choisie.");
    };
    $("#cName").addEventListener("input", (e) => { setup.name = e.target.value; refresh(); });
    $("#cNum").addEventListener("input", (e) => { setup.num = e.target.value; refresh(); });
    $("#cStart").addEventListener("click", () => {
      if (setupError()) return;
      save(newCareer());
      render();
      playIntro(true);
    });
  }

  /* ---------------------------------------------------------
     Classements
     --------------------------------------------------------- */
  function driverStandings(s) {
    const fin = (id) => s.history.map((h) => (h.results.find((r) => r.id === id) || {}).pos || 99).sort((a, b) => a - b);
    return s.drivers.map((d) => ({ d, pts: s.points[d.id] || 0, fin: fin(d.id) }))
      .sort((a, b) => b.pts - a.pts || (() => { for (let i = 0; i < a.fin.length; i++) { const x = a.fin[i] - b.fin[i]; if (x) return x; } return 0; })());
  }
  function teamStandings(s) {
    const best = (id) => Math.min(99, ...s.history.flatMap((h) => h.results.filter((r) => (drv(s, r.id) || {}).team === id).map((r) => r.pos)));
    return CAREER_TEAMS.map((t) => ({ t, pts: s.cpoints[t.id] || 0, best: best(t.id) })).sort((a, b) => b.pts - a.pts || a.best - b.best);
  }
  // limit : nombre de lignes (ton pilote / ton équipe est toujours affiché)
  function driversTable(s, gained, limit) {
    const st = driverStandings(s);
    const rows = st.map((x, i) => ({ x, i })).filter(({ x, i }) => !limit || i < limit || x.d.id === s.me).map(({ x, i }) => {
      const g = gained && gained[x.d.id] ? `<small class="champGain">+${gained[x.d.id]}</small>` : "";
      const wins = x.fin.filter((p) => p === 1).length;
      return `<tr class="${x.d.id === s.me ? "me" : ""}"><td>${i + 1}</td><td><span class="dot" style="background:${TEAM[x.d.team].color}"></span>${esc(x.d.name)} <small class="cNum">#${x.d.number}</small></td><td>${wins || ""}</td><td><b>${x.pts}</b> ${g}</td></tr>`;
    }).join("");
    return `<div class="tableWrap"><table class="champTable cTable"><thead><tr><th>Pos.</th><th>${L("Driver", "Pilote")}</th><th>${L("Wins", "Vict.")}</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function teamsTable(s, gained) {
    const mine = myTeamId(s);
    const rows = teamStandings(s).map((x, i) => {
      const g = gained && gained[x.t.id] ? `<small class="champGain">+${gained[x.t.id]}</small>` : "";
      return `<tr class="${x.t.id === mine ? "me" : ""}"><td>${i + 1}</td><td><span class="dot" style="background:${x.t.color}"></span>${esc(x.t.name)}</td><td><b>${x.pts}</b> ${g}</td></tr>`;
    }).join("");
    return `<div class="tableWrap"><table class="champTable cTable"><thead><tr><th>Pos.</th><th>${L("Team", "Écurie")}</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // Barres de niveau de la voiture (aéro, moteur, châssis) ; s : avec la comparaison à la grille
  function statBars(t, s) {
    const all = s ? Object.values(s.teams) : CAREER_TEAMS;
    return `<div class="cStats">${AREAS.map((a) => {
      const v = t[a.id], best = Math.max(...all.map((x) => x[a.id]));
      const pct = (x) => clamp((x - 70) / (STAT_MAX - 70), 0, 1) * 100;
      return `<div class="cStat"><span>${ico(a.id)} ${a.name}</span><div class="cBar"><i style="width:${pct(v)}%"></i><em style="left:${pct(best)}%" title="${L("Best team:", "Meilleure équipe :")} ${best.toFixed(1)}"></em></div><b>${v.toFixed(1)}</b></div>`;
    }).join("")}</div>`;
  }

  /* ---------------------------------------------------------
     QG de la carrière : prochain GP, R&D, classements
     --------------------------------------------------------- */
  function render() {
    const s = load();
    if (!s || !s.v) return renderSetup();
    const me = drv(s, s.me), tId = me.team, team = s.teams[tId];
    const place = driverStandings(s).findIndex((x) => x.d.id === s.me) + 1;
    const tPlace = teamStandings(s).findIndex((x) => x.t.id === tId) + 1;
    const carRank = Object.entries(s.teams).sort((a, b) => teamAvg(b[1]) - teamAvg(a[1])).findIndex(([id]) => id === tId) + 1;
    const th = (n) => (LANG === "fr" ? n + (n === 1 ? "er" : "e") : ordL(n));

    let next = "";
    if (s.done) {
      const ds = driverStandings(s), ts = teamStandings(s);
      next = `
        <section class="card cFinal">
          <h3 class="cardTitle">${ico("trophy")} ${L(`${s.season} season over`, `Saison ${s.season} terminée`)}</h3>
          <p class="cBig">${ds[0].d.id === s.me ? L("You are world champion!", "Tu es champion du monde !") : `${L("World champion:", "Champion du monde :")} ${esc(ds[0].d.name)}`}</p>
          <p class="help">${L("Your position:", "Ta place :")} ${th(place)} ${L("with", "avec")} ${s.points[s.me]} pts · ${L("Constructors:", "Constructeurs :")} ${esc(ts[0].t.name)} champion, ${esc(TEAM[tId].name)} ${th(tPlace)}</p>
          <button type="button" id="cNew">${L("New career", "Nouvelle carrière")}</button>
          <button type="button" class="ghostBtn" id="cReplayChamp">${L("Replay the title celebration", "Revoir la célébration du titre")}</button>
        </section>`;
    } else {
      const gp = s.races[s.idx], n = s.next;
      const w = n.weather || defaultWeather(gp);
      next = `
        <section class="card">
          <h3 class="cardTitle">${ico("flag")} GP ${s.idx + 1} / ${s.races.length}${L(":", " :")} ${esc(circuitName(gp))}</h3>
          <div class="fieldPair">
            <div class="field"><label for="cLaps">${L("Laps", "Tours")}</label><input type="number" id="cLaps" min="1" max="99" step="1" inputmode="numeric" value="${n.laps}" /></div>
            <div class="field"><label for="cWeather">${L("Conditions", "Ambiance")}</label><select id="cWeather">
              <option value="day"${w === "day" ? " selected" : ""}>${L("Day", "Jour")}</option>
              <option value="rain"${w === "rain" ? " selected" : ""}>${L("Rain", "Pluie")}</option>
              <option value="night"${w === "night" ? " selected" : ""}>${L("Night", "Nuit")}</option></select></div>
          </div>
          <div class="fieldPair">
            <div class="field"><label for="cAssist">${L("Steering assist", "Aide au virage")}</label><select id="cAssist">
              ${ASSIST_LABELS.map((l, i) => `<option value="${i}"${+n.assist === i ? " selected" : ""}>${l}</option>`).join("")}</select></div>
            <div class="field"><label for="cTyre">${L("Starting tyres", "Pneus de départ")}</label><select id="cTyre">
              ${COMPOUNDS.map((c, i) => `<option value="${i}"${+n.tyre === i ? " selected" : ""}>${c.name}</option>`).join("")}</select></div>
          </div>
          <div class="field levelPicker" id="cLevelBox">
            <label for="cDiff">${L("Bot skill", "Niveau des bots")} <output id="cDiffVal">${n.diff}</output></label>
            <input type="range" id="cDiff" min="${BOT_LEVEL_MIN}" max="${BOT_LEVEL_MAX}" step="5" value="${n.diff}" />
            <small id="cDiffInfo">${esc(botLevelLabel(n.diff))}</small>
          </div>
          <p class="note" id="cLapNote"></p>
          <button type="button" id="cGo">${L("Qualifying, then race", "Qualifications puis course")}</button>
        </section>`;
    }

    const upg = AREAS.map((a) => {
      const cost = upgCost(team, a.id), maxed = team[a.id] >= STAT_MAX;
      return `<button type="button" class="cUpg" data-area="${a.id}"${maxed || s.rd < cost || s.done ? " disabled" : ""}>
        <b>${a.name} +${UPG_STEP}</b><small>${maxed ? L("max level", "niveau max") : `${cost} pts`} · ${a.help}</small></button>`;
    }).join("");

    col.innerHTML = `
      <section class="card cHead">
        <h3 class="cardTitle">${ico("helmet")} ${L(`${s.season} Career`, `Carrière ${s.season}`)}</h3>
        <div class="cMe"><span class="cNumBig" style="border-color:${TEAM[tId].color}">${me.number}</span>
          <div><b>${esc(me.name)}</b>${me.replaced ? ` <small class="help">(${L("replacing", "à la place de")} ${esc(me.replaced)})</small>` : ""}<br>
          <span class="dot" style="background:${TEAM[tId].color}"></span>${esc(TEAM[tId].name)}</div></div>
        <div class="cKpis">
          <div><small>${L("Drivers", "Pilotes")}</small><b>${th(place)}</b><small>${s.points[s.me]} pts</small></div>
          <div><small>${L("Constructors", "Constructeurs")}</small><b>${th(tPlace)}</b><small>${s.cpoints[tId]} pts</small></div>
          <div><small>${L("GPs raced", "GP courus")}</small><b>${s.idx}/${s.races.length}</b><small>${s.history.filter((h) => (h.results.find((r) => r.id === s.me) || {}).pos === 1).length} ${L("win(s)", "victoire(s)")}</small></div>
        </div>
      </section>
      ${next}
      <section class="card">
        <h3 class="cardTitle">${ico("wrench")} R&D — ${s.rd} points</h3>
        <p class="help cRdHelp">${L(`Earned at every GP based on your result. Instant upgrade for the whole team (your teammate too). The other teams improve as well. Car #${carRank} of ${CAREER_TEAMS.length}.`, `Gagnés à chaque GP selon ton résultat. Amélioration immédiate pour toute l'équipe (ton coéquipier aussi). Les autres écuries progressent aussi. Voiture n°${carRank} sur ${CAREER_TEAMS.length}.`)}</p>
        ${statBars(team, s)}
        <div class="cUpgs">${upg}</div>
      </section>`;
    side.innerHTML = `
      <details class="card opts" open>
        <summary>${ico("trophy")} ${L("Drivers' championship", "Championnat pilotes")}</summary>
        ${driversTable(s)}
      </details>
      <details class="card opts">
        <summary>${ico("factory")} ${L("Constructors' championship", "Championnat constructeurs")}</summary>
        ${teamsTable(s)}
      </details>
      ${s.history.length ? `<details class="card opts"><summary>${ico("list")} ${L("Your results", "Tes résultats")}</summary>
        <div class="tableWrap"><table class="champTable cTable"><thead><tr><th>GP</th><th>Circuit</th><th>Pos.</th><th>Pts</th><th>R&D</th></tr></thead><tbody>
        ${s.history.map((h, i) => { const r = h.results.find((q) => q.id === s.me) || {}; return `<tr><td>${i + 1}</td><td>${esc(circuitName(h.circuit))}</td><td>${r.pos || "-"}${r.fl ? " " + FL_TAG : ""}</td><td>${r.pts || 0}</td><td>+${h.rd || 0}</td></tr>`; }).join("")}
        </tbody></table></div></details>` : ""}
      <button type="button" class="ghostBtn" id="cQuit">${L("Abandon the career", "Abandonner la carrière")}</button>`;

    // --- branchements ---
    top.innerHTML = slotsHtml();
    bindSlots();
    if (wide) { wide.innerHTML = chartCard(); bindChart(s); }   // graphique en pleine largeur, sous les colonnes
    col.querySelectorAll(".cUpg").forEach((b) => b.addEventListener("click", () => upgrade(b.dataset.area)));
    const quit = $("#cQuit");
    quit.addEventListener("click", () => {
      if (quit.dataset.sure) { clear(); render(); return; }
      quit.dataset.sure = "1"; quit.textContent = L("Confirm abandon (career deleted)", "Confirmer l'abandon (carrière effacée)");
    });
    const nw = $("#cNew");
    if (nw) nw.addEventListener("click", () => { clear(); render(); });
    const rc = $("#cReplayChamp");
    if (rc) rc.addEventListener("click", () => playChampion(s));
    if (s.done) return;

    const lapNote = () => {
      const l = readNum("#cLaps", 1, 99, MIN_PIT_LAPS);
      $("#cLapNote").textContent = l >= MIN_PIT_LAPS
        ? L(`Qualifying mandatory · mandatory pit stop (${l} laps).`, `Qualifications obligatoires · arrêt aux stands obligatoire (${l} tours).`)
        : L(`Qualifying mandatory · no mandatory pit stop under ${MIN_PIT_LAPS} laps.`, `Qualifications obligatoires · pas d'arrêt obligatoire sous ${MIN_PIT_LAPS} tours.`);
    };
    const store = () => {
      const st = load();
      if (!st) return;
      st.next = {
        laps: readNum("#cLaps", 1, 99, MIN_PIT_LAPS), diff: botLevelOf($("#cDiff").value), assist: +$("#cAssist").value,
        tyre: +$("#cTyre").value, weather: $("#cWeather").value
      };
      save(st);
    };
    const hue = () => {
      const l = botLevelOf($("#cDiff").value);
      $("#cDiffVal").textContent = l;
      $("#cDiffInfo").textContent = botLevelLabel(l);
      $("#cLevelBox").style.setProperty("--lvl-hue", Math.round(120 - (l - BOT_LEVEL_MIN) * 1.2));
    };
    $("#cLaps").addEventListener("change", () => { $("#cLaps").value = readNum("#cLaps", 1, 99, MIN_PIT_LAPS); lapNote(); store(); });
    $("#cLaps").addEventListener("input", lapNote);
    $("#cDiff").addEventListener("input", () => { hue(); store(); });
    for (const id of ["#cAssist", "#cTyre", "#cWeather"]) $(id).addEventListener("change", store);
    hue(); lapNote();
    $("#cGo").addEventListener("click", () => { store(); launchGP(); });
  }
  /* ---------------------------------------------------------
     Emplacements de sauvegarde (3 carrières en parallèle)
     --------------------------------------------------------- */
  function slotsHtml() {
    const cells = [];
    for (let n = 1; n <= SLOTS; n++) {
      const st = load(n);
      let who = L("Empty", "Vide"), what = L("New career", "Nouvelle carrière");
      if (st && st.v) {
        const d = drv(st, st.me) || {};
        who = `${esc(d.name || "?")} · ${esc((TEAM[d.team] || {}).name || "")}`;
        what = st.done ? `${L("Season over", "Saison terminée")} · ${st.points[st.me] || 0} pts` : `GP ${st.idx}/${st.races.length} · ${st.points[st.me] || 0} pts`;
      }
      cells.push(`<button type="button" class="cSlot${st && st.v ? "" : " empty"}" data-slot="${n}" aria-pressed="${n === slot}">
        <b>${ico("save")} ${L("Slot", "Emplacement")} ${n}</b><small>${who}</small><small>${what}</small></button>`);
    }
    const has = !!(load() || {}).v;
    return `<section class="card cSlots"><div class="cSlotRow">${cells.join("")}</div>
      <div class="cSlotIO">
        <button type="button" id="cExport"${has ? "" : " disabled"} title="${L("Download this save as a file", "Télécharger cette sauvegarde dans un fichier")}">${ico("download")} ${L("Export", "Exporter")} (${L("slot", "emplacement")} ${slot})</button>
        <button type="button" id="cImport" title="${L("Load a save file into this slot", "Charger un fichier de sauvegarde dans cet emplacement")}">${ico("upload")} ${L("Import", "Importer")} (${L("slot", "emplacement")} ${slot})</button>
        <input type="file" id="cImportFile" accept=".json,application/json" hidden />
      </div>
      <p class="help cIOMsg" id="cIOMsg" role="status" aria-live="polite"></p></section>`;
  }
  function bindSlots() {
    top.querySelectorAll(".cSlot").forEach((b) => b.addEventListener("click", () => {
      slot = +b.dataset.slot;
      storeSet(SLOT_KEY, slot);
      render();
    }));
    const msg = (t, bad) => { const m = $("#cIOMsg"); if (m) { m.textContent = t; m.style.color = bad ? "#ff6b6b" : ""; } };
    // Export : fichier JSON avec la carrière de l'emplacement choisi
    $("#cExport").addEventListener("click", () => {
      const s = load();
      if (!s || !s.v) return;
      const d = drv(s, s.me) || {};
      const file = { app: SAVE_APP, version: 1, exported: new Date().toISOString(), career: s };
      const blob = new Blob([JSON.stringify(file)], { type: "application/json" });
      const a = document.createElement("a");
      const who = String(d.name || "career").normalize("NFD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
      a.href = URL.createObjectURL(blob);
      a.download = `divebomb-career-${who}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      msg(L("Save exported.", "Sauvegarde exportée."));
    });
    // Import : remplace l'emplacement choisi (confirmation s'il contient déjà une carrière)
    const input = $("#cImportFile");
    $("#cImport").addEventListener("click", () => input.click());
    input.addEventListener("change", async () => {
      const f = input.files && input.files[0];
      input.value = "";
      if (!f) return;
      let s;
      try {
        const j = JSON.parse(await f.text());
        s = j && j.app === SAVE_APP ? j.career : j;              // fichier exporté (ou carrière brute)
      } catch (e) { return msg(L("This file isn't a valid save.", "Ce fichier n'est pas une sauvegarde valide."), true); }
      const err = checkSave(s);
      if (err) return msg(err, true);
      const cur = load();
      if (cur && cur.v && !confirm(L(`Replace the career in slot ${slot}? It will be lost (export it first if you want to keep it).`,
        `Remplacer la carrière de l'emplacement ${slot} ? Elle sera perdue (exporte-la d'abord pour la garder).`))) return;
      save(s);
      render();
      msg(L(`Save imported into slot ${slot}.`, `Sauvegarde importée dans l'emplacement ${slot}.`));
    });
  }
  // Vérifie qu'un objet est bien une carrière utilisable ("" si tout va bien, sinon le problème)
  const SAVE_APP = "divebomb-career";
  function checkSave(s) {
    const ok = s && typeof s === "object" && s.v && Array.isArray(s.races) && s.races.length && Array.isArray(s.drivers) &&
      s.teams && typeof s.teams === "object" && s.points && s.cpoints && Array.isArray(s.history) && Number.isInteger(s.idx) && drv(s, s.me);
    if (!ok) return L("This file isn't a valid career save.", "Ce fichier n'est pas une sauvegarde de carrière valide.");
    const missing = s.races.filter((id) => !CIRCUITS[id]);
    if (missing.length) return L(`Unknown circuit(s) in this save: ${missing.join(", ")} (update the game).`, `Circuit(s) inconnu(s) dans cette sauvegarde : ${missing.join(", ")} (mets le jeu à jour).`);
    return "";
  }

  /* ---------------------------------------------------------
     Graphique : performance des voitures au fil de la saison
     Courbe par équipe ; ton équipe (et celle que tu choisis) en couleur, les autres en gris
     --------------------------------------------------------- */
  const METRICS = [
    { id: "total", name: "Total" },
    { id: "aero", name: L("Aero", "Aéro"), k: 0 },
    { id: "engine", name: L("Engine", "Moteur"), k: 1 },
    { id: "chassis", name: L("Chassis", "Châssis"), k: 2 }
  ];
  let chartMetric = "total", chartFocus = null;

  // Axe de la saison complète : départ, chaque GP, (fin de saison). La courbe avance GP après GP :
  // valeur au GP k = voiture telle qu'elle a couru le GP k ; le point "maintenant" est placé au prochain GP.
  // Nom court d'un GP pour l'axe : sans la précision entre parenthèses, coupé entre deux mots
  const SHORT = { mexico: "Mexico", spa: "Spa", lasvegas: "Las Vegas" };
  const shortName = (id) => {
    if (SHORT[id]) return SHORT[id];
    const words = circuitName(id).replace(/\s*\(.*$/, "").split(/\s+/);
    let out = "";
    for (const w of words) { if ((out + " " + w).trim().length > 13) break; out = (out + " " + w).trim(); }
    return out || words[0].slice(0, 13);
  };
  function chartAxis(s) {
    const ax = [{ label: L("Start", "Départ"), name: L("Start of season", "Début de saison") }];
    s.races.forEach((id, i) => ax.push({ label: shortName(id), name: `GP ${i + 1} · ${circuitName(id)}` }));
    if (s.done) ax.push({ label: L("End", "Fin"), name: L("End of season", "Fin de saison") });
    const vals = (s.perf || []).map((p) => p.t);                 // un relevé par position de l'axe (départ, GP 1, …)
    vals.push(snap(s.teams, null).t);                            // niveau actuel = prochain GP (ou fin de saison)
    return { ax, vals: vals.slice(0, ax.length), now: Math.min(vals.length, ax.length) - 1 };
  }
  const valueOf = (arr, m) => (m.k === undefined ? (arr[0] + arr[1] + arr[2]) / 3 : arr[m.k]);

  function chartCard() {
    return `<section class="card" id="cChart">
      <h3 class="cardTitle">${ico("chart")} ${L(`Car performance — ${CAREER_SEASON} season`, `Performance des voitures — saison ${CAREER_SEASON}`)}</h3>
      <div class="cTabs" role="tablist">${METRICS.map((m) => `<button type="button" role="tab" data-metric="${m.id}" aria-selected="${m.id === chartMetric}">${ico(m.id === "total" ? "chart" : m.id)} ${m.name}</button>`).join("")}</div>
      <div class="cPlot"></div>
      <div class="cLegend"></div>
      <details class="cDataTable"><summary>${L("Show as a table", "Voir en tableau")}</summary><div class="cTableBox"></div></details>
    </section>`;
  }

  function bindChart(s) {
    const box = $("#cChart");
    if (!box) return;
    box.querySelectorAll("[data-metric]").forEach((b) => b.addEventListener("click", () => {
      chartMetric = b.dataset.metric;
      box.querySelectorAll("[data-metric]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      drawChart(s);
    }));
    drawChart(s);
  }

  function drawChart(s) {
    const box = $("#cChart");
    const plot = box.querySelector(".cPlot"), legend = box.querySelector(".cLegend"), tbox = box.querySelector(".cTableBox");
    const m = METRICS.find((x) => x.id === chartMetric);
    const { ax, vals, now } = chartAxis(s);
    const mine = myTeamId(s);
    const ids = CAREER_TEAMS.map((t) => t.id);
    const val = (i, id) => valueOf(vals[i][id] || [0, 0, 0], m);
    const dim = (id) => chartFocus && id !== chartFocus;          // une écurie choisie : les autres s'effacent

    // --- légende en bas (trait de couleur + nom) ; clic = isoler une écurie ---
    legend.innerHTML = ids.map((id) => `<button type="button" data-team="${id}" aria-pressed="${id === chartFocus}" class="${dim(id) ? "dim" : ""}${id === mine ? " mine" : ""}">
      <i style="background:${TEAM[id].color}"></i>${esc(TEAM[id].name)}${id === mine ? (LANG === "fr" ? " (toi)" : " (you)") : ""}</button>`).join("");
    legend.querySelectorAll("[data-team]").forEach((b) => b.addEventListener("click", () => {
      chartFocus = chartFocus === b.dataset.team ? null : b.dataset.team;
      drawChart(s);
    }));

    // --- tableau (mêmes données, sans survol) ---
    const rowsT = ids.slice().sort((a, b) => val(now, b) - val(now, a)).map((id) => {
      const d = val(now, id) - val(0, id);
      return `<tr class="${id === mine ? "me" : ""}"><td><span class="dot" style="background:${TEAM[id].color}"></span>${esc(TEAM[id].name)}</td><td>${val(0, id).toFixed(1)}</td><td>${val(now, id).toFixed(1)}</td><td>${d >= 0 ? "+" : ""}${d.toFixed(1)}</td></tr>`;
    }).join("");
    tbox.innerHTML = `<table class="cTable"><thead><tr><th>${LANG === "fr" ? "Écurie</th><th>Départ</th><th>Maintenant</th><th>Évolution" : "Team</th><th>Start</th><th>Now</th><th>Change"}</th></tr></thead><tbody>${rowsT}</tbody></table>`;

    // --- échelles : l'axe X couvre toute la saison, l'axe Y s'adapte aux valeurs ---
    const W = Math.max(360, Math.round(plot.clientWidth || 800)), H = 320, L = 40, R = 16, T = 12, B = 92;
    let lo = Infinity, hiV = -Infinity;
    for (let i = 0; i <= now; i++) for (const id of ids) { const v = val(i, id); lo = Math.min(lo, v); hiV = Math.max(hiV, v); }
    const span = hiV - lo, step = span > 14 ? 2.5 : span > 6 ? 1 : 0.5;
    lo = Math.floor((lo - 0.3) / step) * step; hiV = Math.ceil((hiV + 0.3) / step) * step;
    const n = ax.length - 1;
    const x = (i) => L + (W - L - R) * (i / Math.max(1, n));
    const y = (v) => T + (H - T - B) * (1 - (v - lo) / (hiV - lo));
    const dec = step < 1 ? 1 : 0;

    let svg = "";
    for (let v = lo; v <= hiV + 1e-9; v += step) {
      svg += `<line class="cGrid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="cAxis" x="${L - 7}" y="${y(v) + 4}" text-anchor="end">${LANG === "fr" ? v.toFixed(dec).replace(".", ",") : v.toFixed(dec)}</text>`;
    }
    svg += `<line class="cBase" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
    ax.forEach((p, i) => {                                       // noms des GP en diagonale, comme les années
      svg += `<line class="cTick" x1="${x(i)}" x2="${x(i)}" y1="${H - B}" y2="${H - B + 4}"/>`;
      svg += `<text class="cAxis${i === now ? " now" : ""}" transform="translate(${x(i) + 4},${H - B + 10}) rotate(-50)" text-anchor="end">${esc(p.label)}</text>`;
    });
    if (now < n) svg += `<rect class="cFuture" x="${x(now)}" y="${T}" width="${x(n) - x(now)}" height="${H - T - B}"/><text class="cAxis" x="${x(now) + 6}" y="${T + 12}">${LANG === "fr" ? "prochain GP" : "next GP"}</text>`;
    const path = (id) => { let d = ""; for (let i = 0; i <= now; i++) d += `${i ? "L" : "M"}${x(i).toFixed(1)},${y(val(i, id)).toFixed(1)}`; return d; };
    const order = ids.filter((id) => dim(id)).concat(ids.filter((id) => !dim(id) && id !== mine && id !== chartFocus), ids.filter((id) => id === chartFocus && id !== mine), [mine]);
    for (const id of order) {
      svg += `<path class="cLine${dim(id) ? " dim" : ""}${id === mine ? " mine" : ""}" style="stroke:${TEAM[id].color}" d="${path(id)}"/>`;
      if (now === 0 && !dim(id)) svg += `<circle class="cEnd" cx="${x(0)}" cy="${y(val(0, id))}" r="3.5" style="fill:${TEAM[id].color}"/>`;
    }
    svg += `<line class="cCross" x1="0" x2="0" y1="${T}" y2="${H - B}" visibility="hidden"/>`;
    svg += `<g class="cDots"></g><rect class="cHit" x="${L - 10}" y="0" width="${W - L - R + 20}" height="${H - B}"/>`;
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" tabindex="0" role="img" aria-label="${LANG === "fr" ? `Niveau ${esc(m.name)} des 11 écuries au fil de la saison` : `${esc(m.name)} level of the 11 teams over the season`}">${svg}</svg><div class="cTip" hidden></div>`;

    // --- survol : ligne verticale + valeurs de toutes les écuries à ce GP ---
    const el = plot.querySelector("svg"), tip = plot.querySelector(".cTip"), cross = el.querySelector(".cCross"), dots = el.querySelector(".cDots");
    let cur = -1;
    const show = (i) => {
      cur = clamp(i, 0, now);
      cross.setAttribute("x1", x(cur)); cross.setAttribute("x2", x(cur)); cross.setAttribute("visibility", "visible");
      dots.innerHTML = ids.filter((id) => !dim(id)).map((id) => `<circle cx="${x(cur)}" cy="${y(val(cur, id))}" r="4" style="fill:${TEAM[id].color}" class="cEnd"/>`).join("");
      const rows = ids.slice().sort((a, b) => val(cur, b) - val(cur, a))
        .map((id, k) => `<div class="${id === mine || id === chartFocus ? "on" : ""}"><span>${k + 1}</span><i style="background:${TEAM[id].color}"></i><span>${esc(TEAM[id].name)}</span><b>${val(cur, id).toFixed(1)}</b></div>`).join("");
      tip.innerHTML = `<p><b>${esc(ax[cur].name)}</b>${cur === now && !s.done ? (LANG === "fr" ? " · niveau actuel" : " · current level") : ""}</p>${rows}`;
      tip.hidden = false;
      const px = x(cur);
      tip.style.left = (px > W / 2 ? px - tip.offsetWidth - 14 : px + 14) + "px";
    };
    const hide = () => { cur = -1; tip.hidden = true; cross.setAttribute("visibility", "hidden"); dots.innerHTML = ""; };
    const rect = el.querySelector(".cHit");
    rect.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * W;
      show(Math.round((vx - L) / (W - L - R) * n));
    });
    rect.addEventListener("pointerleave", hide);
    el.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); show((cur < 0 ? now : cur) + (e.key === "ArrowRight" ? 1 : -1)); }
      else if (e.key === "Escape") hide();
    });
    el.addEventListener("blur", hide);
  }

  function readNum(sel, lo, hi, def) { return clamp(parseInt($(sel).value, 10) || def, lo, hi); }

  function upgrade(area) {
    const s = load();
    if (!s || s.done) return;
    const t = s.teams[myTeamId(s)], cost = upgCost(t, area);
    if (s.rd < cost || t[area] >= STAT_MAX) return;
    s.rd -= cost;
    t[area] = Math.min(STAT_MAX, t[area] + UPG_STEP);
    t.upg[area] = (t.upg[area] || 0) + 1;
    save(s);
    render();
  }

  /* ---------------------------------------------------------
     Lancement d'un GP : les réglages de la carrière passent dans le menu
     --------------------------------------------------------- */
  function launchGP() {
    const s = load();
    if (!s || s.done) return;
    const n = s.next;
    selectCircuit(s.races[s.idx]);
    lapSelect.value = n.laps;
    weatherSelect.value = n.weather || defaultWeather(s.races[s.idx]);
    botSelect.value = s.drivers.length - 1;
    diffSelect.value = n.diff;
    if (tyreSelect) tyreSelect.value = n.tyre;
    if (assistSelect) assistSelect.value = n.assist;
    const q = $("#qualiToggle");
    if (q) q.checked = true;                                // qualifications obligatoires (ton réglage n'est pas modifié)
    launching = true;
    startGame(1);
  }

  /* ---------------------------------------------------------
     Branchement sur le jeu
     --------------------------------------------------------- */
  const o = { startGame, saveSettings, createField, endRace };

  startGame = function (count) {
    active = launching;                                     // un autre mode lancé = pas de carrière
    launching = false;
    if (active) { const r = $("#restartBtn"); if (r) r.hidden = true; }   // "Recommencer" fausserait la saison
    return o.startGame(count);
  };
  saveSettings = function () { if (!active) o.saveSettings(); };   // les réglages du GP ne remplacent pas les tiens

  // Grille : les pilotes de la saison dans les voitures de leur équipe (l'ordre est décidé par les qualifications)
  createField = function (n, b, d) {
    o.createField(n, b, d);
    const s = active && load();
    if (!s) return;
    const diff = difficultyFor(s.next.diff);
    const others = s.drivers.filter((x) => x.id !== s.me).sort(() => Math.random() - 0.5);
    const me = drv(s, s.me);
    let k = 0;
    for (const car of cars) {
      const dr = car.human ? me : others[k++];
      if (!dr) continue;
      const t = s.teams[dr.team];
      car.name = dr.code;
      car.color = TEAM[dr.team].color;
      car.careerId = dr.id;
      if (car.human) {
        car.carPerf = { aero: statMult(t.aero), engine: statMult(t.engine), chassis: statMult(t.chassis) };
        const img = new Image();                            // livrée de l'équipe (comme les bots)
        img.src = "img/car_2.png";
        car.img = img;
        img.decode().then(() => { if (car.img === img) car.sprite = makeLivery(img, car.color); }).catch(() => { /* ignore */ });
        continue;
      }
      const skill = clamp(1 - diff.spread * (RATING_TOP - dr.rating) / RATING_SPAN, 0.1, 1);
      const perf = Math.round((diff.perf || 1) * statMult(teamAvg(t)) * 1000) / 1000;   // voiture de l'équipe
      car.skill = skill;
      car.brain = makeBotBrain(skill, { ...diff, perf });
      planTyres(car, true);
      car.tyreGrip = COMPOUNDS[car.comp].grip;
    }
    computeStandings();
  };

  /* ---------------------------------------------------------
     Fin de GP : points pilotes / constructeurs, R&D, progrès des rivaux
     --------------------------------------------------------- */
  function award(s) {
    const eff = (c) => (c.finished ? c.totalTime + c.penalty : Infinity);
    const list = cars.slice().sort((a, b) => (eff(a) !== eff(b) ? eff(a) - eff(b) : progress(b) - progress(a)));
    const fastest = cars.filter((c) => c.bestLap !== null).sort((a, b) => a.bestLap - b.bestLap)[0];
    const gained = {}, tGained = {}, results = [];
    list.forEach((c, i) => {
      const d = drv(s, c.careerId);
      if (!d) return;
      const pts = POINTS[i] || 0;
      s.points[d.id] = (s.points[d.id] || 0) + pts;
      s.cpoints[d.team] = (s.cpoints[d.team] || 0) + pts;
      gained[d.id] = pts;
      tGained[d.team] = (tGained[d.team] || 0) + pts;
      results.push({ id: d.id, pos: i + 1, pts, fl: c === fastest });
    });
    const mine = results.find((r) => r.id === s.me) || { pos: list.length, fl: false };
    const n = Math.max(2, list.length);
    const rd = Math.round((RD_BASE + RD_RANGE * (n - mine.pos) / (n - 1) + (mine.fl ? RD_FASTEST : 0)) * rdScale(s));
    s.rd += rd;
    const myTeam = myTeamId(s);
    (s.perf = s.perf || []).push(snap(s.teams, s.races[s.idx]));   // voitures telles qu'elles ont couru ce GP (graphique)
    for (const [id, t] of Object.entries(s.teams)) {         // les rivaux développent aussi leur voiture
      if (id === myTeam) continue;
      for (const a of AREAS) t[a.id] = Math.min(STAT_MAX, Math.round((t[a.id] + Math.random() * RIVAL_DEV * rdScale(s)) * 10) / 10);
    }
    s.history.push({ circuit: s.races[s.idx], results, rd });
    s.idx++;
    s.done = s.idx >= s.races.length;
    if (!s.done) s.next.weather = defaultWeather(s.races[s.idx]);   // l'ambiance se choisit à chaque GP
    return { gained, tGained, rd, mine };
  }

  endRace = function () {
    o.endRace();
    if (!active) return;
    active = false;
    const s = load();
    if (!s) return;
    const r = award(s);
    save(s);

    const replay = $("#replay"); if (replay) replay.remove();
    const toMenu = $("#toMenu");
    const sec = document.createElement("section");
    sec.className = "champSection";
    sec.innerHTML = `
      <h2 class="champTitle">${s.done ? L(`${s.season} season over`, `Saison ${s.season} terminée`) : L(`${s.season} season — after ${s.idx} GP of ${s.races.length}`, `Saison ${s.season} — après ${s.idx} GP sur ${s.races.length}`)}</h2>
      <p class="champWinner">${L("You finish", "Tu termines")} P${r.mine.pos}${L(":", " :")} +${POINTS[r.mine.pos - 1] || 0} pts · +${r.rd} ${L("R&D points", "points R&D")}${r.mine.fl ? L(" (incl. fastest lap)", " (dont meilleur tour)") : ""}</p>
      <h3 class="cSub">${L("Drivers", "Pilotes")}</h3>${driversTable(s, r.gained, 10)}
      <h3 class="cSub">${L("Constructors", "Constructeurs")}</h3>${teamsTable(s, r.tGained)}`;
    if (toMenu) {
      toMenu.before(sec);
      toMenu.className = "btn";
      toMenu.textContent = s.done ? L("See the season review", "Voir le bilan de la saison") : L("Career HQ: R&D and next GP", "QG carrière : R&D et GP suivant");
      toMenu.focus();
    } else results.appendChild(sec);
    if (window.ChampUI) window.ChampUI.layout();             // course à gauche, saison à droite
    playPodium(s, r);                                        // podium animé par-dessus l'écran de résultats
  };

  // Fin de saison (js/career-champion.js) : le champion du monde fait des donuts
  function playChampion(s) {
    if (typeof CareerChampion === "undefined" || !s || !s.done) return;
    const ds = driverStandings(s), ts = teamStandings(s);
    const champ = ds[0] && ds[0].d;
    if (!champ) return;
    const t = TEAM[champ.team];
    const count = (fn) => s.history.filter((h) => { const x = h.results.find((res) => res.id === champ.id); return x && fn(x.pos); }).length;
    const gap = ds[1] ? s.points[champ.id] - s.points[ds[1].d.id] : 0;
    const me = champ.id === s.me;
    const myPlace = ds.findIndex((x) => x.d.id === s.me) + 1;
    CareerChampion.play({
      season: s.season, name: champ.name, team: t.name, color: t.color, number: champ.number, me,
      stats: [
        [s.points[champ.id], L("points", "points")],
        [count((p) => p === 1), L("wins", "victoires")],
        [count((p) => p <= 3), L("podiums", "podiums")],
        [ds[1] ? "+" + gap : "—", L("ahead of P2", "d'avance sur le 2e")]
      ],
      extra: (ts[0] ? L(`Constructors' champion: ${ts[0].t.name}`, `Champion constructeurs : ${ts[0].t.name}`) : "") +
        (me ? "" : " · " + L(`You finish P${myPlace} with ${s.points[s.me]} pts`, `Tu termines ${myPlace === 1 ? "1er" : myPlace + "e"} avec ${s.points[s.me]} pts`))
    });
  }

  // Podium animé (js/career-podium.js) : les 3 premiers du GP qui vient de se terminer
  function playPodium(s, r) {
    if (typeof CareerPodium === "undefined") { if (s.done) playChampion(s); return; }
    const h = s.history[s.history.length - 1];
    if (!h) return;
    const eff = (c) => (c.finished ? c.totalTime + c.penalty : Infinity);
    const carOf = (id) => cars.find((c) => c.careerId === id);
    const t1 = carOf(h.results[0] && h.results[0].id);
    const podium = h.results.slice(0, 3).map((res) => {
      const d = drv(s, res.id), c = carOf(res.id);
      let gap = "";
      if (c && t1 && isFinite(eff(c))) gap = res.pos === 1 ? fmt(eff(c)) : "+" + ((eff(c) - eff(t1)) / 1000).toFixed(3) + " s";
      return { pos: res.pos, name: d.name, team: TEAM[d.team].name, color: TEAM[d.team].color, gap, me: res.id === s.me };
    });
    const pos = r.mine.pos, pts = POINTS[pos - 1] || 0;
    CareerPodium.play({
      onDone: s.done ? () => playChampion(s) : null,           // dernier GP : le champion fête son titre
      kicker: `${circuitName(h.circuit)} · GP ${s.idx}/${s.races.length}`,
      podium,
      mine: (pos === 1 ? L("You win! ", "Tu gagnes ! ") : pos <= 3 ? L("On the podium! ", "Sur le podium ! ") : "") +
        `${L("You finish", "Tu termines")} P${pos} · +${pts} pts · +${r.rd} R&D`
    });
  }

  /* ---------------------------------------------------------
     Démarrage : on revient sur l'onglet utilisé en dernier
     --------------------------------------------------------- */
  let tab = "quick";
  try { tab = localStorage.getItem(TAB_KEY) === "career" ? "career" : "quick"; } catch (e) { /* ignore */ }
  setTab(tab);
  // la carrière n'existe qu'en F1 : dans les autres disciplines, les onglets sont cachés
  const syncDisc = () => {
    tabs.hidden = discipline !== "f1";
    if (discipline !== "f1") return menu.classList.remove("careerTab");
    let t = "quick";
    try { t = localStorage.getItem(TAB_KEY) === "career" ? "career" : "quick"; } catch (e) { /* ignore */ }
    setTab(t);
  };
  window.addEventListener("disciplinechange", syncDisc);
  if (discipline !== "f1") syncDisc();
})();
