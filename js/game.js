"use strict";

/* =========================================================
   Boucle principale, démarrage, grille de départ, feux, réglages du menu
   (à charger EN DERNIER : il lance l'initialisation du menu)
   ========================================================= */

/* ---------- Lecture des champs numériques du menu (valeur vide ou invalide corrigée) ---------- */
const lastBots = {};                                                                              // nombre de bots mémorisé par discipline
function maxBots() { return discipline === "drift" ? 10 : 50; }
function readBots() { return Math.max(0, Math.min(maxBots(), parseInt(botSelect.value, 10) || 0)); }    // 0 à 50 bots (10 en drift)
function readDiff() { return botLevelOf(diffSelect.value); }                                       // 50 à 150
// Valeur + texte d'explication sous la jauge (couleur : vert -> rouge)
function updateDiffInfo() {
  const l = readDiff();
  const v = document.querySelector("#diffValue"), info = document.querySelector("#diffInfo");
  if (v) v.textContent = l;
  if (info) info.textContent = botLevelLabel(l);
  (diffSelect.closest(".levelPicker") || diffSelect).style.setProperty("--lvl-hue", Math.round(120 - (l - BOT_LEVEL_MIN) * 1.2));
}
function readLaps() { return Math.max(1, Math.min(99, parseInt(lapSelect.value, 10) || 3)); }     // 1 à 99 tours

/* ---------- Boucle principale à pas fixe ---------- */
function frame(ts) {
  loopID = requestAnimationFrame(frame);
  if (!lastTs) lastTs = ts;
  const dt = Math.min((ts - lastTs) / 1000, MAX_FRAME_TIME);
  lastTs = ts;

  frameDt = dt;
  frameCount++;
  if (started && !raceOver) { if (freeRide) pollPadFree(); pollPadPause(); pollPadTyres(); pollPadCam(); }
  if (dt > 0) fps = fps ? fps * 0.9 + (1 / dt) * 0.1 : 1 / dt;

  if (!paused) {
    accumulator += dt;
    while (accumulator >= STEP) {
      physicsStep();
      accumulator -= STEP;
    }
  }

  if (!document.hidden) render(paused ? 1 : accumulator / STEP);   // page cachée (course en ligne) : physique seule, pas de dessin
  Sound.update();

  if (raceOver && gameTime - raceOverAt > 2500) endRace();
}

/* ---------- Démarrage ---------- */
// Remet à zéro ce qu'une course précédente a laissé (enchaîner les courses sans recharger la page,
// ex. championnat en ligne : la connexion au salon doit rester ouverte)
function resetRace() {
  cancelAnimationFrame(loopID);
  chunks.clear();                                       // morceaux pré-dessinés de l'ancien circuit
  skids.length = 0; skidPos = 0; particles.length = 0;
  started = false; paused = false; raceOver = false; raceOverAt = 0; firstFinishAt = null;
  lightsOn = 0; lightsVisible = false; stepCount = 0; lastLeader = 0;
  for (const k of Object.keys(rankMemo)) delete rankMemo[k];
  ghost.rec = []; ghost.play = null; ghost.dur = 0;
  for (const [id, orig] of [["p1_hud", "hudP1"], ["p2_hud", "hudP2"]]) {   // buildHud renomme ces panneaux
    const el = document.querySelector("#" + id);
    if (el) { el.id = orig; el.classList.remove("finished"); el.textContent = ""; }
  }
  document.querySelectorAll("#game .dash").forEach((d) => d.remove());   // tableaux de bord (recréés par buildHud)
  if (pauseOverlay) pauseOverlay.hidden = true;
  if (results) results.hidden = true;
}

async function startGame(count) {
  resetRace();
  playerCount = count;
  botEnabled = count === 1;
  totalLaps = readLaps();
  freeRide = freeNext; freeNext = false;                // drift : balade libre (sans bots, sans tours)
  if (freeRide) totalLaps = 9999;
  weather = weatherSelect ? weatherSelect.value : "day";
  readOptions();
  assistLevel = readAssist();
  applyCircuit(CIRCUITS[selectedCircuitId()]);
  startTyre = tyreSelect ? parseInt(tyreSelect.value, 10) : 1;
  timeTrial = OPT.ghost && count === 1 && readBots() === 0;
  saveSettings();
  Sound.allowed = OPT.sound;
  if (!OPT.sound) Sound.setMuted(true, true);            // son décoché : coupé pour cette course (M le réactive)
  if (OPT.sound) Sound.init();                          // le navigateur exige un clic pour activer le son
  // les éléments d'interface des fonctionnalités désactivées sont masqués
  gameBox.classList.toggle("drift", DRIFT);
  gameBox.classList.toggle("free", freeRide);
  gameBox.classList.toggle("no-drs", !OPT.drs);
  gameBox.classList.toggle("no-tyres", !OPT.tyres);
  gameBox.classList.toggle("no-gearbox", !OPT.gearbox);

  menuError.hidden = true;
  const loading = LoadingScreen.show(circuit);           // écran de chargement (au moins ~3 s, voir js/loading.js)
  await sleep(30);

  try {
    buildTrack();
    loading.progress(0.1);
    prepareTrackPaths();
    buildMinimap();
    loading.progress(0.15);
    await prepareChunks((f) => loading.progress(0.15 + 0.85 * f));
  } catch (err) {
    console.error(err);
    loading.hide();
    menuError.hidden = false;
    menuError.style.color = "#ff6b6b";
    menuError.textContent = L("Error while building the circuit (see the console).", "Erreur pendant la création du circuit (voir la console).");
    return;
  }

  menu.hidden = true;
  gameBox.hidden = false;
  createField(count, freeRide ? 0 : readBots(), readDiff());
  const hud2 = document.querySelector("#hudP2");     // à récupérer AVANT buildHud (qui renomme l'identifiant)
  buildHud("p1", "P1");
  if (!botEnabled) buildHud("p2", "P2");
  if (hud2) hud2.hidden = botEnabled;
  if (boardEl) boardEl.hidden = !botEnabled || !OPT.board || freeRide;

  const W = canvas.width, H = canvas.height;
  views = botEnabled
    ? [{ x: 0, y: 0, w: W, h: H, p: player1 }]
    : [{ x: 0, y: 0, w: W / 2, h: H, p: player1 }, { x: W / 2, y: 0, w: W / 2, h: H, p: player2 }];

  await Promise.all(cars.map((c) =>
    new Promise((r) => (c.img.complete ? r() : (c.img.onload = c.img.onerror = r)))
  ));
  for (const c of cars) if (c.bot || (DRIFT && !c.sprite)) c.sprite = makeLivery(c.img, c.color);
  computeStandings();

  await loading.finish();                              // extinction des feux de l'écran de chargement
  render(1);                                           // la grille est dessinée sous l'écran qui s'efface
  loading.hide();
  if (freeRide) toast(L("Free ride: no timer, no laps. Space: handbrake · R: back on track", "Free ride : ni chrono ni tours. Espace : frein à main · R : remise en piste"), "good", 4500);
  else await countdown();
  if (DRIFT && !freeRide) toast(L("Most points wins: link your drifts, avoid the walls!", "Le plus de points gagne : enchaîne les glisses, évite les murs !"), "info", 4000);
  if (pitMandatory()) {                                // tour conseillé pour l'arrêt, selon le pneu de départ (usure ≈ 85 %)
    const pitLap = (h) => Math.max(1, Math.min(totalLaps - 1, Math.round(0.85 * WEAR_RACE_SHARE * Math.max(TYRE_RULE_LAPS, totalLaps) / COMPOUNDS[h.comp].wear)));
    const hs = humans.filter(Boolean);
    const txt = hs.map((h) => `${hs.length > 1 ? h.name + " · " : ""}${COMPOUNDS[h.comp].name}${L(": pit around lap", " : pit vers le tour")} ${pitLap(h)}`).join("  |  ");
    setTimeout(() => toast(`${L("Mandatory pit stop", "Arrêt obligatoire")} · ${txt}`, "info", 4500), 2800);
  }

  gameTime = 0;
  accumulator = 0;
  lastTs = 0;
  started = true;
  loopID = requestAnimationFrame(frame);
}

/* ---------- Position de départ ---------- */
// Préférence du joueur : numéro de place (1 = pole) ou 0 = aléatoire
function readGridPref() {
  if (gridRandom && gridRandom.checked) return 0;
  return Math.max(1, Math.min(51, parseInt(gridSelect && gridSelect.value, 10) || HUMAN_GRID_POS + 1));
}
function syncGridUI() { if (gridSelect && gridRandom) gridSelect.disabled = gridRandom.checked; }

// Répartit les humains sur la grille. prefs[h] = place voulue (1..) ou 0 (aléatoire) pour l'humain h.
// Renvoie owner[k] = indice de l'humain sur la case k, ou -1 pour un bot.
// Déterministe pour un même "rnd" : en ligne, tous les PC obtiennent la même grille.
function gridOwners(total, prefs, rnd) {
  const owner = new Array(total).fill(-1);
  const free = (k) => k >= 0 && k < total && owner[k] < 0;
  // 1) places choisies, dans l'ordre des joueurs ; place déjà prise -> la plus proche derrière, sinon devant
  prefs.forEach((p, h) => {
    if (!p) return;
    const want = Math.min(total, Math.max(1, p)) - 1;
    for (let d = 0; d < total; d++) {
      if (free(want + d)) { owner[want + d] = h; return; }
      if (free(want - d)) { owner[want - d] = h; return; }
    }
  });
  // 2) places aléatoires parmi les cases restantes
  prefs.forEach((p, h) => {
    if (p) return;
    const left = [];
    for (let k = 0; k < total; k++) if (owner[k] < 0) left.push(k);
    if (left.length) owner[left[Math.floor(rnd() * left.length)]] = h;
  });
  return owner;
}

// Crée la grille de départ : bots (du plus rapide au plus lent) + pilote(s) humain(s) à la place choisie
function createField(nHumans, nBots, level) {
  const diff = difficultyFor(level);
  const names = BOT_NAMES.slice().sort(() => Math.random() - 0.5);
  const bots = [];
  for (let i = 0; i < nBots; i++) {
    const skill = clamp(1 - diff.spread * (nBots > 1 ? i / (nBots - 1) : 0) + (Math.random() - 0.5) * 0.12, 0.1, 1);
    bots.push({ skill, name: names[i % names.length].slice(0, 3).toUpperCase(), color: BOT_COLORS[i % BOT_COLORS.length] });
  }
  bots.sort((a, b) => b.skill + (Math.random() - 0.5) * 0.1 - a.skill);       // qualifications : un peu de hasard
  const total = nHumans + nBots;
  // P2 (écran partagé) suit P1 sur la grille, ou part lui aussi au hasard
  const pref = readGridPref();
  const owner = gridOwners(total, [pref, pref ? pref + 1 : 0].slice(0, nHumans), Math.random);
  cars = []; humans = [];
  let bi = 0;
  for (let k = 0; k < total; k++) {
    const row = Math.floor(k / 2), col = k % 2;
    const spot = gridSpot(-32 - row * 40 - col * 20, col === 0 ? -12 : 12);
    const hi = owner[k];
    let car;
    if (hi >= 0) {
      car = createPlayer(spot.x, spot.y, spot.angle, hi === 0 ? "img/car_1.png" : "img/car_2.png");
      car.human = true; car.bot = false;
      car.comp = car.nextComp = startTyre;
      car.name = hi === 0 ? "P1" : "P2";
      car.color = hi === 0 ? COLORS.p1 : COLORS.p2;
      car.hudId = hi === 0 ? "p1" : "p2";
      humans[hi] = car;
    } else {
      const b = bots[bi++];
      car = createPlayer(spot.x, spot.y, spot.angle, "img/car_2.png");
      car.human = false; car.bot = true;
      car.name = b.name; car.color = b.color;
      car.brain = makeBotBrain(b.skill, diff);
      planTyres(car, true);                        // stratégie : pneu de départ + arrêts prévus (ai.js)
    }
    car.ti = spot.i;
    car.bay = k % PIT_BAYS;                              // emplacement dans les stands (12 emplacements, partagés au-delà)
    car.tyreGrip = COMPOUNDS[car.comp].grip;
    cars.push(car);
  }
  player1 = humans[0];
  player2 = humans[1] || null;
  computeStandings();
}

// Feux de départ : 5 feux rouges qui s'allument, puis extinction = départ
async function countdown() {
  lightsVisible = true;
  for (let n = 1; n <= 5; n++) {
    lightsOn = n;
    render(1);
    Sound.light();
    for (let k = 0; k < 16; k++) {                       // on fait hurler les moteurs pendant l'attente
      for (const c of cars) {
        const rev = n >= 4 && k < 10 && (c.human || Math.random() < 0.02 || c.thr > 0.5);
        c.thr = rev ? 1 : 0;
        c.rpm += ((rev ? 0.8 + 0.1 * Math.sin(k + c.rank) : 0.3) - c.rpm) * 0.4;
      }
      Sound.update();
      await sleep(50);
      render(1);                                          // le repère de ta voiture s'anime
    }
  }
  for (let w = 500 + Math.random() * 900; w > 0; w -= 50) { await sleep(Math.min(50, w)); render(1); }
  lightsOn = 0;
  lightsVisible = false;
  for (const c of cars) { c.thr = 0; c.rpm = 0.3; }
  Sound.lightsOut();
  toast(weather === "rain" ? L("Wet track: take care!", "Piste mouillée : prudence !") : weather === "night" ? L("Night race: lights on", "Course de nuit : phares allumés") : L("Have a good race!", "Bonne course !"), "good", 2600);
}

/* ---------- Réglages mémorisés, records, menu pause, relance ---------- */
const WEATHER_LABEL = { day: L("day", "jour"), rain: L("rain", "pluie"), night: L("night", "nuit") };

// Liste des circuits du menu (remplie à partir de CIRCUITS) et ligne d'infos
function populateCircuits() {
  if (!circuitSelect) return;
  circuitSelect.textContent = "";
  let grp = null;
  for (const c of circuitList()) {                               // groupes : Grands Prix de la saison, puis les autres
    if (!grp || grp.label !== circuitGroup(c)) { grp = document.createElement("optgroup"); grp.label = circuitGroup(c); circuitSelect.appendChild(grp); }
    grp.appendChild(new Option(c.name, c.id));
  }
  circuitSelect.value = defaultCircuitId();
}
// Choisit un circuit, en changeant de discipline si besoin (salon en ligne, reprise d'un championnat…)
function selectCircuit(id) {
  if (!CIRCUITS[id]) return;
  if (disciplineOf(CIRCUITS[id]) !== discipline) setDiscipline(disciplineOf(CIRCUITS[id]));
  circuitSelect.value = id;
}
// Change la discipline du menu : sa liste de circuits, ses modes de jeu (classes f1Only / driftOnly, css/carousel.css)
const lastCircuit = {};            // dernier circuit choisi dans chaque discipline
function setDiscipline(id) {
  if (circuitSelect.value) lastCircuit[discipline] = circuitSelect.value;
  lastBots[discipline] = readBots();
  discipline = id;
  botSelect.max = maxBots();
  if (lastBots[id] !== undefined) botSelect.value = lastBots[id];
  botSelect.value = readBots();
  try { localStorage.setItem(DISC_KEY, id); } catch (e) { /* ignore */ }
  menu.classList.toggle("driftMode", id === "drift");
  populateCircuits();
  if (CIRCUITS[lastCircuit[id]]) circuitSelect.value = lastCircuit[id];
  updateCircuitInfo();
  updateRecordInfo();
  window.dispatchEvent(new Event("disciplinechange"));      // carrousel, carrière, championnat, salon
}
// Identifiant du circuit réellement utilisé (le menu peut être vide si le circuit mémorisé n'existe plus)
function selectedCircuitId() {
  return circuitSelect && CIRCUITS[circuitSelect.value] ? circuitSelect.value : defaultCircuitId();
}
function updateCircuitInfo() {
  const c = CIRCUITS[selectedCircuitId()];
  const scale = disciplineOf(c) !== "drift" ? L("real scale", "échelle réelle")
    : c.scale ? L(`real layout enlarged ×${c.scale} · © OpenStreetMap`, `tracé réel agrandi ×${String(c.scale).replace(".", ",")} · © OpenStreetMap`) : L("fictional layout", "tracé inventé");
  if (circuitInfo && c) circuitInfo.textContent = `Circuit${L(":", " :")} ${c.name} (${c.length}, ${scale})`;
  if (typeof drawCircuitPreview === "function") drawCircuitPreview();   // aperçu à droite du menu
}

function updateRecordInfo() {
  if (!recordInfo || !weatherSelect) return;
  if (discipline === "drift") {
    const b = driftBest(circuitSelect.value), txt = [];
    if (b.race) txt.push(`${L("Best race score:", "Record en course :")} ${numFmt(b.race)} pts`);
    if (b.combo) txt.push(`${L("Best combo:", "Meilleur combo :")} ${numFmt(b.combo)} pts`);
    recordInfo.textContent = txt.join(" · ") || L("No score yet on this circuit", "Pas encore de score sur ce circuit");
    return;
  }
  const r = records[recordKey(weatherSelect.value, circuitSelect.value)];
  recordInfo.textContent = r ? `${L("Lap record", "Record du circuit")} (${WEATHER_LABEL[weatherSelect.value]})${L(":", " :")} ${fmt(r)}` : L("No record yet in these conditions", "Pas encore de record pour cette ambiance");
}

function loadSettings() {
  const st = storeGet(SETTINGS_KEY, null);
  menu.classList.toggle("driftMode", discipline === "drift");
  if (st) {
    Object.assign(lastCircuit, { f1: st.circuit }, st.circuits);          // un circuit mémorisé par discipline
    st.circuit = lastCircuit[discipline];
    Object.assign(lastBots, { f1: st.bots }, st.botCounts);               // idem pour le nombre de bots
    st.bots = lastBots[discipline];
    for (const [el, k] of [[circuitSelect, "circuit"], [lapSelect, "laps"], [weatherSelect, "weather"], [botSelect, "bots"], [diffSelect, "diff"], [tyreSelect, "tyre"]]) {
      if (el && st[k] !== undefined) el.value = k === "diff" ? botLevelOf(st[k]) : st[k];
    }
  }
  if (st && st.grid !== undefined) {                              // place de départ : numéro ou 0 = aléatoire
    if (gridRandom) gridRandom.checked = st.grid === 0;
    if (gridSelect && st.grid > 0) gridSelect.value = st.grid;
  }
  syncGridUI();
  if (assistSelect && st && st.assist !== undefined) assistSelect.value = String(st.assist);
  updateAssistInfo();
  if (st && st.opts) {
    for (const k of Object.keys(OPT)) {
      const el = document.querySelector("#opt_" + k);
      if (el && st.opts[k] !== undefined) el.checked = !!st.opts[k];
    }
  }
  // Réglage système « réduire les animations » : effets visuels (tremblements, vignette) coupés par défaut
  const fx = document.querySelector("#opt_fx");
  if (fx && !(st && st.opts && st.opts.fx !== undefined) && window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) fx.checked = false;
  syncOptionUI();
  updateDiffInfo();
  if (circuitSelect) circuitSelect.value = selectedCircuitId();   // circuit mémorisé inconnu -> circuit par défaut
  lapSelect.value = readLaps();
  botSelect.max = maxBots();
  botSelect.value = readBots();
  records = storeGet(RECORDS_KEY, {});
  // anciens records (une clé par ambiance) -> records de Silverstone
  let migrated = false;
  for (const w of ["day", "rain", "night"]) {
    if (records[w] === undefined) continue;
    const k = recordKey(w, "silverstone");
    if (!records[k] || records[w] < records[k]) records[k] = records[w];
    delete records[w];
    migrated = true;
  }
  if (migrated) storeSet(RECORDS_KEY, records);
  updateCircuitInfo();
  updateRecordInfo();
}

// Texte sous le choix de l'aide au virage
function updateAssistInfo() {
  const el = document.querySelector("#assistInfo");
  if (!el) return;
  el.textContent = [
    L("No assist: it's up to you to manage throttle, brakes and steering. The fastest option if you drive well.", "Aucune aide : à toi de doser gaz, frein et volant. C'est le plus rapide si tu conduis bien."),
    L("Partial assist: limits wheelspin, locking and big slides. About 1.5 s slower per minute of lap than a perfect lap without assist.", "Aide partielle : limite le patinage, le blocage des roues et les grosses glisses. Environ 1,5 s plus lent par minute de tour qu'un tour parfait sans aide."),
    L("Full assist: the car barely slides anymore. Ideal for fun or for beginners, but about 3 s slower per minute of lap.", "Aide complète : la voiture ne glisse presque plus. Idéal pour s'amuser ou débuter, mais environ 3 s plus lent par minute de tour.")
  ][readAssist()];
}

// Les réglages qui dépendent d'une fonctionnalité sont grisés quand elle est désactivée
function syncOptionUI() {
  const t = document.querySelector("#opt_tyres");
  if (tyreSelect && t) tyreSelect.disabled = !t.checked;
}

function saveSettings() {
  lastCircuit[discipline] = circuitSelect.value;
  lastBots[discipline] = readBots();
  storeSet(SETTINGS_KEY, { circuit: lastCircuit.f1, circuits: { ...lastCircuit }, laps: readLaps(), weather: weatherSelect.value, bots: lastBots.f1, botCounts: { ...lastBots }, diff: readDiff(), grid: readGridPref(), tyre: tyreSelect ? tyreSelect.value : "1", assist: ownAssist(), opts: optionBoxes() });
}

// Recommencer la course (mêmes réglages) : on recharge la page et on relance automatiquement
function restartRace() {
  try { sessionStorage.setItem(AUTO_KEY, freeRide ? "free" : String(playerCount || 1)); } catch (e) { /* ignore */ }
  location.reload();
}

/* ---------- Branchement du menu (au chargement) ---------- */
(function initMenu() {
  const on = (sel, fn) => { const e = document.querySelector(sel); if (e) e.addEventListener("click", fn); };
  on("#onePlayer", () => startGame(1));
  on("#twoPlayers", () => startGame(2));
  on("#freeBtn", startFreeRide);
  on("#resumeBtn", () => togglePause());
  const setAll = (v) => { for (const k of Object.keys(OPT)) { const el = document.querySelector("#opt_" + k); if (el) el.checked = v; } syncOptionUI(); };
  on("#optAll", () => setAll(true));
  on("#optNone", () => setAll(false));
  for (const k of Object.keys(OPT)) { const el = document.querySelector("#opt_" + k); if (el) el.addEventListener("change", syncOptionUI); }
  on("#restartBtn", restartRace);
  if (lapSelect) lapSelect.addEventListener("change", () => { lapSelect.value = readLaps(); });
  if (botSelect) botSelect.addEventListener("change", () => { botSelect.value = readBots(); });
  if (diffSelect) diffSelect.addEventListener("input", updateDiffInfo);
  if (assistSelect) assistSelect.addEventListener("change", () => {
    updateAssistInfo();
    const st = storeGet(SETTINGS_KEY, {}) || {};                 // mémorisé tout de suite (le mode chrono ne sauvegarde pas les réglages)
    st.assist = ownAssist();
    storeSet(SETTINGS_KEY, st);
  });
  if (gridRandom) gridRandom.addEventListener("change", syncGridUI);
  if (gridSelect) gridSelect.addEventListener("change", () => { if (!gridRandom.checked) gridSelect.value = readGridPref(); });
  on("#menuBtn", () => location.reload());
  if (weatherSelect) weatherSelect.addEventListener("change", updateRecordInfo);
  if (circuitSelect) circuitSelect.addEventListener("change", () => { updateCircuitInfo(); updateRecordInfo(); });
  populateCircuits();
  // le navigateur n'active le son qu'après une action de l'utilisateur
  window.addEventListener("keydown", () => Sound.init());
  window.addEventListener("pointerdown", () => Sound.init());
  loadSettings();
  try {
    const auto = sessionStorage.getItem(AUTO_KEY);
    if (auto) { sessionStorage.removeItem(AUTO_KEY); if (auto === "free") startFreeRide(); else startGame(parseInt(auto, 10) || 1); }
  } catch (e) { /* ignore */ }
})();