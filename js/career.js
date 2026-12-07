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
  const col = $("#careerCol"), tabs = $("#menuTabs");
  if (!col || !tabs || typeof CAREER_TEAMS === "undefined") return;

  const STATE_KEY = "f1race.career", TAB_KEY = "f1race.menuTab";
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
    { id: "aero", name: "Aérodynamique", icon: "🪽", help: "appui : virages rapides" },
    { id: "engine", name: "Moteur", icon: "⚙️", help: "accélération, vitesse de pointe" },
    { id: "chassis", name: "Châssis", icon: "🔩", help: "adhérence : virages lents, freinages" }
  ];
  const TEAM = Object.fromEntries(CAREER_TEAMS.map((t) => [t.id, t]));

  const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const load = () => storeGet(STATE_KEY, null);
  const save = (s) => storeSet(STATE_KEY, s);
  const clear = () => { try { localStorage.removeItem(STATE_KEY); } catch (e) { /* ignore */ } };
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
  for (const b of tabs.querySelectorAll("button")) b.addEventListener("click", () => setTab(b.dataset.tab));

  /* ---------------------------------------------------------
     Nouvelle carrière : choix des GP et du pilote
     --------------------------------------------------------- */
  const setup = { races: circuitList().filter((c) => SEASON_ORDER.includes(c.id)).map((c) => c.id), mode: "pick", seat: "ver", name: "", num: "" };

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
    const order = circuitList().map((c) => c.id);
    const races = setup.races.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const s = {
      v: 1, season: CAREER_SEASON, races, idx: 0, me, teams, drivers, rd: 0, history: [], done: false,
      points: Object.fromEntries(drivers.map((d) => [d.id, 0])),
      cpoints: Object.fromEntries(CAREER_TEAMS.map((t) => [t.id, 0])),
      next: { laps: MIN_PIT_LAPS, diff: readDiff(), assist: ownAssist(), tyre: 1, weather: defaultWeather(races[0]) }
    };
    return s;
  }

  // Erreur bloquante du formulaire (ou "" si tout est bon)
  function setupError() {
    if (!setup.races.length) return "Choisis au moins 1 Grand Prix.";
    if (setup.mode !== "own") return "";
    const name = setup.name.trim();
    if (name.length < 2) return "Donne un nom à ton pilote (2 lettres minimum).";
    const n = parseInt(setup.num, 10);
    if (!(n >= 1 && n <= 99)) return "Choisis un numéro entre 1 et 99.";
    const owner = CAREER_DRIVERS.find((d) => d.number === n && d.id !== setup.seat);
    if (owner) return `Le numéro ${n} est déjà pris par ${owner.name}.`;
    return "";
  }

  function renderSetup() {
    const order = circuitList();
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
        <h3 class="cardTitle"><span>🏆</span> Nouvelle carrière — ton pilote</h3>
        <div class="field">
          <label class="opt"><input type="radio" name="cMode" value="pick"${setup.mode === "pick" ? " checked" : ""} /> Piloter un pilote de la grille</label>
          <label class="opt"><input type="radio" name="cMode" value="own"${setup.mode === "own" ? " checked" : ""} /> Créer mon pilote (il remplace un pilote)</label>
        </div>
        <div class="field">
          <label for="cSeat">${setup.mode === "own" ? "Pilote remplacé" : "Pilote"}</label>
          <select id="cSeat">${seats}</select>
        </div>
        <div class="fieldPair" ${setup.mode === "own" ? "" : "hidden"}>
          <div class="field"><label for="cName">Nom</label><input type="text" id="cName" maxlength="20" autocomplete="off" placeholder="Prénom Nom" value="${esc(setup.name)}" /></div>
          <div class="field"><label for="cNum">Numéro</label><input type="number" id="cNum" min="1" max="99" step="1" inputmode="numeric" placeholder="1-99" value="${esc(setup.num)}" /></div>
        </div>
        <div class="cTeamInfo">
          <span class="dot" style="background:${team.color}"></span><b>${esc(team.name)}</b> · voiture n°${rank} sur ${CAREER_TEAMS.length} au départ
          ${statBars(team, null)}
        </div>
      </section>
      <section class="card">
        <h3 class="cardTitle"><span>🗓️</span> Grands Prix — saison ${CAREER_SEASON}</h3>
        <div class="field">
          <label>Grands Prix <small>(${setup.races.length} choisi${setup.races.length > 1 ? "s" : ""}, dans l'ordre du calendrier)</small></label>
          <div class="optBtns">
            <button type="button" data-preset="season">Saison complète</button>
            <button type="button" data-preset="half">Mi-saison (12)</button>
            <button type="button" data-preset="none">Aucun</button>
          </div>
          <div class="champGrid" id="cGpList">${chips}</div>
        </div>
        <button type="button" id="cStart"${err ? " disabled" : ""}>🏁 Lancer la carrière</button>
        <p class="help" id="cMsg">${err ? esc(err) : "Qualifications obligatoires. Avant chaque GP : tours, niveau des bots, aides, ambiance et pneus. Ta carrière est sauvegardée dans ce navigateur."}</p>
      </section>`;

    col.querySelectorAll("[data-gp]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.gp, k = setup.races.indexOf(id);
      if (k >= 0) setup.races.splice(k, 1); else setup.races.push(id);
      renderSetup();
    }));
    col.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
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
      $("#cMsg").textContent = e || "Prêt ! Ta voiture et ton coéquipier sont ceux de l'équipe choisie.";
    };
    $("#cName").addEventListener("input", (e) => { setup.name = e.target.value; refresh(); });
    $("#cNum").addEventListener("input", (e) => { setup.num = e.target.value; refresh(); });
    $("#cStart").addEventListener("click", () => {
      if (setupError()) return;
      save(newCareer());
      render();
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
    return `<div class="tableWrap"><table class="champTable cTable"><thead><tr><th>Pos.</th><th>Pilote</th><th>Vict.</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function teamsTable(s, gained) {
    const mine = myTeamId(s);
    const rows = teamStandings(s).map((x, i) => {
      const g = gained && gained[x.t.id] ? `<small class="champGain">+${gained[x.t.id]}</small>` : "";
      return `<tr class="${x.t.id === mine ? "me" : ""}"><td>${i + 1}</td><td><span class="dot" style="background:${x.t.color}"></span>${esc(x.t.name)}</td><td><b>${x.pts}</b> ${g}</td></tr>`;
    }).join("");
    return `<div class="tableWrap"><table class="champTable cTable"><thead><tr><th>Pos.</th><th>Écurie</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // Barres de niveau de la voiture (aéro, moteur, châssis) ; s : avec la comparaison à la grille
  function statBars(t, s) {
    const all = s ? Object.values(s.teams) : CAREER_TEAMS;
    return `<div class="cStats">${AREAS.map((a) => {
      const v = t[a.id], best = Math.max(...all.map((x) => x[a.id]));
      const pct = (x) => clamp((x - 70) / (STAT_MAX - 70), 0, 1) * 100;
      return `<div class="cStat"><span>${a.icon} ${a.name}</span><div class="cBar"><i style="width:${pct(v)}%"></i><em style="left:${pct(best)}%" title="Meilleure équipe : ${best.toFixed(1)}"></em></div><b>${v.toFixed(1)}</b></div>`;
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
    const th = (n) => n + (n === 1 ? "er" : "e");

    let next = "";
    if (s.done) {
      const ds = driverStandings(s), ts = teamStandings(s);
      next = `
        <section class="card cFinal">
          <h3 class="cardTitle"><span>🏆</span> Saison ${s.season} terminée</h3>
          <p class="cBig">${ds[0].d.id === s.me ? "🥇 Tu es champion du monde !" : `Champion du monde : ${esc(ds[0].d.name)}`}</p>
          <p class="help">Ta place : ${th(place)} avec ${s.points[s.me]} pts · Constructeurs : ${esc(ts[0].t.name)} champion, ${esc(TEAM[tId].name)} ${th(tPlace)}</p>
          <button type="button" id="cNew">🔄 Nouvelle carrière</button>
        </section>`;
    } else {
      const gp = s.races[s.idx], n = s.next;
      const w = n.weather || defaultWeather(gp);
      next = `
        <section class="card">
          <h3 class="cardTitle"><span>🏁</span> GP ${s.idx + 1} / ${s.races.length} : ${esc(circuitName(gp))}</h3>
          <div class="fieldPair">
            <div class="field"><label for="cLaps">Tours</label><input type="number" id="cLaps" min="1" max="99" step="1" inputmode="numeric" value="${n.laps}" /></div>
            <div class="field"><label for="cWeather">Ambiance</label><select id="cWeather">
              <option value="day"${w === "day" ? " selected" : ""}>☀️ Jour</option>
              <option value="rain"${w === "rain" ? " selected" : ""}>🌧️ Pluie</option>
              <option value="night"${w === "night" ? " selected" : ""}>🌙 Nuit</option></select></div>
          </div>
          <div class="fieldPair">
            <div class="field"><label for="cAssist">Aide au virage</label><select id="cAssist">
              ${ASSIST_LABELS.map((l, i) => `<option value="${i}"${+n.assist === i ? " selected" : ""}>${["🏁", "🟡", "🟢"][i]} ${l}</option>`).join("")}</select></div>
            <div class="field"><label for="cTyre">Pneus de départ</label><select id="cTyre">
              ${COMPOUNDS.map((c, i) => `<option value="${i}"${+n.tyre === i ? " selected" : ""}>${["🔴", "🟡", "⚪"][i]} ${c.name}</option>`).join("")}</select></div>
          </div>
          <div class="field levelPicker" id="cLevelBox">
            <label for="cDiff">Niveau des bots <output id="cDiffVal">${n.diff}</output></label>
            <input type="range" id="cDiff" min="${BOT_LEVEL_MIN}" max="${BOT_LEVEL_MAX}" step="5" value="${n.diff}" />
            <small id="cDiffInfo">${esc(botLevelLabel(n.diff))}</small>
          </div>
          <p class="note" id="cLapNote"></p>
          <button type="button" id="cGo">🏁 Qualifications puis course</button>
        </section>`;
    }

    const upg = AREAS.map((a) => {
      const cost = upgCost(team, a.id), maxed = team[a.id] >= STAT_MAX;
      return `<button type="button" class="cUpg" data-area="${a.id}"${maxed || s.rd < cost || s.done ? " disabled" : ""}>
        <b>${a.icon} ${a.name} +${UPG_STEP}</b><small>${maxed ? "niveau max" : `${cost} pts`} · ${a.help}</small></button>`;
    }).join("");

    col.innerHTML = `
      <section class="card cHead">
        <h3 class="cardTitle"><span>🏆</span> Carrière ${s.season}</h3>
        <div class="cMe"><span class="cNumBig" style="border-color:${TEAM[tId].color}">${me.number}</span>
          <div><b>${esc(me.name)}</b>${me.replaced ? ` <small class="help">(à la place de ${esc(me.replaced)})</small>` : ""}<br>
          <span class="dot" style="background:${TEAM[tId].color}"></span>${esc(TEAM[tId].name)}</div></div>
        <div class="cKpis">
          <div><small>Pilotes</small><b>${th(place)}</b><small>${s.points[s.me]} pts</small></div>
          <div><small>Constructeurs</small><b>${th(tPlace)}</b><small>${s.cpoints[tId]} pts</small></div>
          <div><small>GP courus</small><b>${s.idx}/${s.races.length}</b><small>${s.history.filter((h) => (h.results.find((r) => r.id === s.me) || {}).pos === 1).length} victoire(s)</small></div>
        </div>
      </section>
      ${next}
      <section class="card">
        <h3 class="cardTitle"><span>🔧</span> R&D — ${s.rd} points</h3>
        <p class="help cRdHelp">Gagnés à chaque GP selon ton résultat. Amélioration immédiate pour toute l'équipe (ton coéquipier aussi). Les autres écuries progressent aussi. Voiture n°${carRank} sur ${CAREER_TEAMS.length}.</p>
        ${statBars(team, s)}
        <div class="cUpgs">${upg}</div>
      </section>
      <details class="card opts" open>
        <summary><span>📊</span> Championnat pilotes</summary>
        ${driversTable(s)}
      </details>
      <details class="card opts">
        <summary><span>🏭</span> Championnat constructeurs</summary>
        ${teamsTable(s)}
      </details>
      ${s.history.length ? `<details class="card opts"><summary><span>📜</span> Tes résultats</summary>
        <div class="tableWrap"><table class="champTable cTable"><thead><tr><th>GP</th><th>Circuit</th><th>Pos.</th><th>Pts</th><th>R&D</th></tr></thead><tbody>
        ${s.history.map((h, i) => { const r = h.results.find((q) => q.id === s.me) || {}; return `<tr><td>${i + 1}</td><td>${esc(circuitName(h.circuit))}</td><td>${r.pos || "-"}${r.fl ? " ⚡" : ""}</td><td>${r.pts || 0}</td><td>+${h.rd || 0}</td></tr>`; }).join("")}
        </tbody></table></div></details>` : ""}
      <button type="button" class="ghostBtn" id="cQuit">✖ Abandonner la carrière</button>`;

    // --- branchements ---
    col.querySelectorAll(".cUpg").forEach((b) => b.addEventListener("click", () => upgrade(b.dataset.area)));
    const quit = $("#cQuit");
    quit.addEventListener("click", () => {
      if (quit.dataset.sure) { clear(); render(); return; }
      quit.dataset.sure = "1"; quit.textContent = "✖ Confirmer l'abandon (carrière effacée)";
    });
    const nw = $("#cNew");
    if (nw) nw.addEventListener("click", () => { clear(); render(); });
    if (s.done) return;

    const lapNote = () => {
      const l = readNum("#cLaps", 1, 99, MIN_PIT_LAPS);
      $("#cLapNote").textContent = l >= MIN_PIT_LAPS
        ? `Qualifications obligatoires · arrêt aux stands obligatoire (${l} tours).`
        : `Qualifications obligatoires · pas d'arrêt obligatoire sous ${MIN_PIT_LAPS} tours.`;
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
    circuitSelect.value = s.races[s.idx];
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
      <h2 class="champTitle">🏆 ${s.done ? `Saison ${s.season} terminée` : `Saison ${s.season} — après ${s.idx} GP sur ${s.races.length}`}</h2>
      <p class="champWinner">Tu termines P${r.mine.pos} : +${POINTS[r.mine.pos - 1] || 0} pts · 🔧 +${r.rd} points R&D${r.mine.fl ? " (dont meilleur tour)" : ""}</p>
      <h3 class="cSub">Pilotes</h3>${driversTable(s, r.gained, 10)}
      <h3 class="cSub">Constructeurs</h3>${teamsTable(s, r.tGained)}`;
    if (toMenu) {
      toMenu.before(sec);
      toMenu.className = "btn";
      toMenu.textContent = s.done ? "🏆 Voir le bilan de la saison" : "🔧 QG carrière : R&D et GP suivant";
      toMenu.focus();
    } else results.appendChild(sec);
    if (window.ChampUI) window.ChampUI.layout();             // course à gauche, saison à droite
  };

  /* ---------------------------------------------------------
     Démarrage : on revient sur l'onglet utilisé en dernier
     --------------------------------------------------------- */
  let tab = "quick";
  try { tab = localStorage.getItem(TAB_KEY) === "career" ? "career" : "quick"; } catch (e) { /* ignore */ }
  setTab(tab);
})();
