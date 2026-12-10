"use strict";

/* =========================================================
   Mode CHAMPIONNAT
   À charger APRÈS js/chrono.js (on enveloppe les fonctions du jeu, comme online.js et chrono.js).

   - on choisit les circuits (chacun une seule fois) dans l'ordre des courses
   - mêmes réglages pour toutes les courses (tours, ambiance, bots, niveau) : ceux du menu au lancement
   - mêmes pilotes d'une course à l'autre (noms, couleurs, niveau des bots)
   - points F1 : 25-18-15-12-10-8-6-4-2-1 aux 10 premiers, +1 pour le meilleur tour s'il est dans le top 10
   - après chaque course : résultats + classement provisoire ; après la dernière : classement final
   - le championnat est sauvegardé (on peut quitter et le reprendre plus tard depuis le menu)
   ========================================================= */
(function () {
  const $ = (s) => document.querySelector(s);
  const btn = $("#champBtn"), box = $("#champBox");
  if (!btn || !box) return;                                // index.html sans le mode championnat

  const STATE_KEY = "divebomb.champ", AUTO_CH = "divebomb.autoChamp";
  const POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  const FASTEST_LAP_POINT = 1;
  const ME = "P1";

  const stateKey = () => (discipline === "f1" ? STATE_KEY : STATE_KEY + "." + discipline);   // un championnat par discipline
  const loadState = () => storeGet(stateKey(), null);
  const saveState = (s) => storeSet(stateKey(), s);
  const clearState = () => { try { localStorage.removeItem(stateKey()); } catch (e) { /* ignore */ } };
  let active = false, launching = false;
  let picked = [];                                          // circuits choisis (dans l'ordre)

  /* ---------------------------------------------------------
     Menu : choix des circuits
     --------------------------------------------------------- */
  const list = $("#champCircuits"), startBtn = $("#champStart"), msg = $("#champMsg"), resume = $("#champResume");
  function renderPicker() {
    list.textContent = "";
    let grp = null, col = null;                                   // un bloc de 3 colonnes par groupe
    for (const c of circuitList()) {
      if (circuitGroup(c) !== grp) { grp = circuitGroup(c); const h = document.createElement("div"); h.className = "champSep"; h.textContent = grp; list.appendChild(h); col = document.createElement("div"); col.className = "champCols"; list.appendChild(col); }
      const b = document.createElement("button");
      b.type = "button";
      const n = picked.indexOf(c.id);
      b.className = "champChip" + (n >= 0 ? " on" : "");
      b.innerHTML = (n >= 0 ? `<i>${n + 1}</i>` : "<i>+</i>") + `<span></span><small>${c.length}</small>`;
      b.querySelector("span").textContent = c.name;
      b.title = c.name + " (" + c.length + ")";                // nom complet au survol
      b.addEventListener("click", () => {
        const k = picked.indexOf(c.id);
        if (k >= 0) picked.splice(k, 1); else picked.push(c.id);     // chaque circuit une seule fois
        renderPicker();
      });
      col.appendChild(b);
      col.style.gridTemplateRows = `repeat(${Math.ceil(col.children.length / 3)}, auto)`;   // remplissage colonne par colonne
    }
    startBtn.textContent = picked.length ? `${L("Start the championship", "Lancer le championnat")} (${picked.length} ${L("race", "course")}${picked.length > 1 ? "s" : ""})` : L("Pick at least 1 circuit", "Choisis au moins 1 circuit");
    startBtn.disabled = !picked.length;
    renderResume();
  }
  function renderResume() {
    const s = loadState();
    if (!resume) return;
    resume.textContent = "";
    if (!s || s.done) return;
    const p = document.createElement("p");
    p.className = "help";
    p.textContent = `${L("Championship in progress: race", "Championnat en cours : course")} ${s.idx + 1} / ${s.races.length} (${CIRCUITS[s.races[s.idx]] ? CIRCUITS[s.races[s.idx]].name : s.races[s.idx]})`;
    const go = document.createElement("button"); go.type = "button"; go.textContent = L("Resume", "Reprendre");
    go.addEventListener("click", () => launchRace());
    const table = document.createElement("button"); table.type = "button"; table.textContent = L("Standings", "Classement");
    table.addEventListener("click", () => showStandingsOnly(s));
    const stop = document.createElement("button"); stop.type = "button"; stop.textContent = L("Abandon", "Abandonner");
    stop.addEventListener("click", () => {
      if (stop.dataset.sure) { clearState(); renderResume(); return; }
      stop.dataset.sure = "1"; stop.textContent = L("Confirm abandon", "Confirmer l'abandon");
    });
    const row = document.createElement("div"); row.className = "optBtns";
    row.append(go, table, stop);
    resume.append(p, row);
  }

  // Les pilotes du championnat (fixes pour toutes les courses), même tirage que createField
  function makeRoster(nBots, level) {
    const diff = difficultyFor(level);
    const names = BOT_NAMES.slice().sort(() => Math.random() - 0.5);
    const out = [];
    for (let i = 0; i < nBots; i++) {
      const skill = clamp(1 - diff.spread * (nBots > 1 ? i / (nBots - 1) : 0) + (Math.random() - 0.5) * 0.12, 0.1, 1);
      out.push({ name: names[i % names.length].slice(0, 3).toUpperCase() + (i >= names.length ? String(Math.floor(i / names.length) + 1) : ""), color: BOT_COLORS[i % BOT_COLORS.length], skill });
    }
    return out;
  }

  startBtn.addEventListener("click", () => {
    if (!picked.length) return;
    let nb = readBots();
    if (nb < 1) { nb = 9; botSelect.value = nb; msg.textContent = L("You need opponents: 9 bots added.", "Il faut des adversaires : 9 bots ajoutés."); }
    const s = {
      races: picked.slice(), idx: 0, laps: readLaps(), weather: weatherSelect.value, bots: nb, diff: readDiff(),
      roster: makeRoster(nb, readDiff()), points: {}, history: [], done: false
    };
    s.points[ME] = 0;
    for (const r of s.roster) s.points[r.name] = 0;
    saveState(s);
    launchRace();
  });

  /* ---------------------------------------------------------
     Lancement d'une course du championnat
     --------------------------------------------------------- */
  function launchRace() {
    const s = loadState();
    if (!s || s.done) return;
    // réglages du championnat dans le menu (circuit de la course, tours, ambiance, bots, niveau)
    selectCircuit(s.races[s.idx]);
    lapSelect.value = s.laps;
    weatherSelect.value = s.weather;
    botSelect.value = s.bots;
    diffSelect.value = s.diff;
    launching = true;
    startGame(1);
  }

  /* ---------------------------------------------------------
     Branchement sur le jeu
     --------------------------------------------------------- */
  const o = { startGame, saveSettings, createField, endRace };

  startGame = function (count) {
    active = launching;                                     // un autre mode lancé = plus de championnat
    launching = false;
    const r = $("#restartBtn");
    if (r && active) r.hidden = true;                      // "Recommencer" fausserait le championnat
    return o.startGame(count);
  };
  saveSettings = function () { if (!active) o.saveSettings(); };   // les réglages du championnat ne remplacent pas les tiens

  // Grille : les bots du championnat (toujours les mêmes) remplacent ceux tirés au hasard
  createField = function (n, b, d) {
    o.createField(n, b, d);
    const s = active && loadState();
    if (!s) return;
    const diff = difficultyFor(s.diff);
    const order = s.roster.slice(0, maxBots()).sort((p, q) => q.skill + (Math.random() - 0.5) * 0.1 - p.skill);   // qualifications
    let k = 0;
    for (const car of cars) {
      if (!car.bot) { if (car === player1) car.name = ME; continue; }
      const r = order[k++];
      if (!r) continue;
      car.name = r.name; car.color = r.color; car.skill = r.skill;
      car.brain = makeBotBrain(r.skill, diff);
      planTyres(car, true);
      car.tyreGrip = COMPOUNDS[car.comp].grip;
    }
    computeStandings();
  };

  /* ---------------------------------------------------------
     Fin de course : points, classement provisoire ou final
     --------------------------------------------------------- */
  function classification() {
    if (DRIFT) return driftOrder();                        // drift : aux points
    const eff = (c) => (c.finished ? c.totalTime + c.penalty : Infinity);
    return cars.slice().sort((a, b) => (eff(a) !== eff(b) ? eff(a) - eff(b) : progress(b) - progress(a)));
  }

  // Classement du championnat : points, puis nombre de victoires, de 2e places, etc.
  function standings(s, me = ME) {
    const names = Object.keys(s.points);
    const finishes = (n) => s.history.map((h) => (h.results.find((r) => r.name === n) || {}).pos || 99);
    const color = (n) => (s.colors && s.colors[n]) || (n === me ? COLORS.p1 : ((s.roster || []).find((r) => r.name === n) || {}).color || "#888");
    return names.map((n) => ({ name: n, pts: s.points[n], color: color(n), fin: finishes(n).sort((a, b) => a - b) }))
      .sort((a, b) => b.pts - a.pts || (() => { for (let i = 0; i < Math.max(a.fin.length, b.fin.length); i++) { const d = (a.fin[i] || 99) - (b.fin[i] || 99); if (d) return d; } return 0; })());
  }

  function standingsTable(s, gained, me = ME) {
    const rows = standings(s, me).map((d, i) => {
      const g = gained && gained[d.name] ? `<small class="champGain">+${gained[d.name]}</small>` : "";
      const wins = d.fin.filter((p) => p === 1).length;
      return `<tr class="${d.name === me ? "me" : ""}"><td>${i + 1}</td><td><span class="dot" style="background:${d.color}"></span>${d.name}</td><td>${wins || ""}</td><td><b>${d.pts}</b> ${g}</td></tr>`;
    }).join("");
    return `<div class="tableWrap"><table class="champTable"><thead><tr><th>Pos.</th><th>${L("Driver", "Pilote")}</th><th>${L("Wins", "Victoires")}</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // Résultats de chaque course (grille : une colonne par circuit)
  function historyTable(s, me = ME) {
    if (!s.history.length) return "";
    const head = s.history.map((h, i) => `<th title="${(CIRCUITS[h.circuit] || {}).name || h.circuit}">C${i + 1}</th>`).join("");
    const rows = standings(s, me).map((d) => `<tr class="${d.name === me ? "me" : ""}"><td><span class="dot" style="background:${d.color}"></span>${d.name}</td>${s.history.map((h) => {
      const r = h.results.find((q) => q.name === d.name);
      return `<td>${r ? r.pos + (r.fl ? " " + FL_TAG : "") : "-"}</td>`;
    }).join("")}</tr>`).join("");
    const legend = s.history.map((h, i) => `C${i + 1} = ${(CIRCUITS[h.circuit] || {}).name || h.circuit}`).join(" · ");
    return `<details class="champHist"><summary>${L("Race-by-race results", "Résultats course par course")}</summary><div class="tableWrap"><table class="champTable"><thead><tr><th>${L("Driver", "Pilote")}</th>${head}</tr></thead><tbody>${rows}</tbody></table></div><p class="help">${legend} · ${FL_TAG} ${L("fastest lap", "meilleur tour")}</p></details>`;
  }

  // Points de la course qui vient de se terminer (classement + meilleur tour) ; s.idx passe à la course suivante
  function award(s) {
    const list = classification();
    const fastest = DRIFT ? null : cars.filter((c) => c.bestLap !== null).sort((a, b) => a.bestLap - b.bestLap)[0];
    const gained = {}, results = [];
    list.forEach((c, i) => {
      let pts = POINTS[i] || 0;
      const fl = c === fastest;
      if (fl && i < 10) pts += FASTEST_LAP_POINT;
      gained[c.name] = pts;
      s.points[c.name] = (s.points[c.name] || 0) + pts;
      if (s.colors) s.colors[c.name] = c.color;
      results.push({ name: c.name, pos: i + 1, pts, fl });
    });
    s.history.push({ circuit: s.races[s.idx], results });
    s.idx++;
    s.done = s.idx >= s.races.length;
    return gained;
  }
  // partagé avec le mode en ligne (online.js)
  // Écran de résultats en 2 colonnes : la course à gauche, le championnat à droite, les boutons en bas
  function layout() {
    const sec = results.querySelector(".champSection");
    if (!sec || results.classList.contains("champMode")) return;
    results.classList.add("champMode");
    const left = document.createElement("div"); left.className = "resRace";
    const btns = document.createElement("div"); btns.className = "resBtns";
    for (const el of [...results.children]) {
      if (el === sec) continue;
      if (el.tagName === "BUTTON") btns.appendChild(el); else left.appendChild(el);
    }
    const cols = document.createElement("div"); cols.className = "resCols";
    cols.append(left, sec);
    results.append(cols, btns);
  }
  // partagé avec le mode en ligne (online.js)
  window.ChampUI = {
    award, layout,
    html: (s, gained, me) => results_header(s, me) + standingsTable(s, gained, me) + historyTable(s, me)
  };

  endRace = function () {
    o.endRace();
    if (!active) return;
    const s = loadState();
    if (!s) return;
    const gained = award(s);
    saveState(s);
    active = false;

    // on complète l'écran de résultats
    const replay = $("#replay"); if (replay) replay.remove();
    const toMenu = $("#toMenu");
    const head = results_header(s);
    const sec = document.createElement("section");
    sec.className = "champSection";
    sec.innerHTML = head + standingsTable(s, gained) + historyTable(s);
    if (toMenu) toMenu.before(sec); else results.appendChild(sec);

    if (!s.done) {
      const next = document.createElement("button");
      next.className = "btn"; next.id = "champNext";
      next.textContent = `${L("Race", "Course")} ${s.idx + 1} / ${s.races.length}${L(":", " :")} ${(CIRCUITS[s.races[s.idx]] || {}).name || s.races[s.idx]}`;
      next.addEventListener("click", () => { try { sessionStorage.setItem(AUTO_CH, "1"); } catch (e) { /* ignore */ } location.reload(); });
      if (toMenu) { toMenu.before(next); toMenu.textContent = L("Menu (championship saved)", "Menu (championnat sauvegardé)"); }
      next.focus();
    } else if (toMenu) {
      toMenu.textContent = L("Finish the championship", "Terminer le championnat");
      toMenu.addEventListener("click", clearState);
      toMenu.focus();
    }
    layout();                                             // course à gauche, championnat à droite
  };

  function results_header(s, me = ME) {
    if (!s.done) return `<h2 class="champTitle">${L(`Provisional standings — after ${s.idx} race${s.idx > 1 ? "s" : ""} of ${s.races.length}`, `Classement provisoire — après ${s.idx} course${s.idx > 1 ? "s" : ""} sur ${s.races.length}`)}</h2>`;
    const st = standings(s, me), place = st.findIndex((d) => d.name === me) + 1;
    const podium = st.slice(0, 3).map((d, i) => `<div class="champPod p${i + 1}"><b>${i + 1}</b><span class="dot" style="background:${d.color}"></span>${d.name}<small>${d.pts} pts</small></div>`).join("");
    return `<h2 class="champTitle">${L("Championship over — final standings", "Championnat terminé — classement final")}</h2>
      <p class="champWinner">${st[0].name === me ? L("You are world champion!", "Tu es champion du monde !") : `Champion${L(":", " :")} ${st[0].name}`} · ${L("your position:", "ta place :")} ${place ? ordL(place) : "-"}</p>
      <div class="champPodium">${podium}</div>`;
  }

  // Menu > "Classement" d'un championnat en cours
  function showStandingsOnly(s) {
    results.innerHTML = `<h1>${L("Championship", "Championnat")}</h1><h2 class="champTitle">${L(`Standings after ${s.idx} race${s.idx > 1 ? "s" : ""} of ${s.races.length}`, `Classement après ${s.idx} course${s.idx > 1 ? "s" : ""} sur ${s.races.length}`)}</h2>${standingsTable(s)}${historyTable(s)}<button class="btn ghostBtn" id="champClose">${L("Back", "Retour")}</button>`;
    results.hidden = false;
    $("#champClose").addEventListener("click", () => { results.hidden = true; });
  }

  /* ---------------------------------------------------------
     Démarrage
     --------------------------------------------------------- */
  btn.addEventListener("click", () => { box.open = true; box.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
  renderPicker();
  window.addEventListener("disciplinechange", () => { picked = []; renderPicker(); });
  try {
    if (sessionStorage.getItem(AUTO_CH)) { sessionStorage.removeItem(AUTO_CH); setTimeout(launchRace, 0); }   // course suivante
  } catch (e) { /* ignore */ }
})();
