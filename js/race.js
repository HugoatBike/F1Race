"use strict";

/* =========================================================
   Course : classement, secteurs, tours, fin de course, boucle de physique
   ========================================================= */

/* ---------- Classement en direct (distance parcourue sur le circuit) ---------- */
function progress(p) {
  if (p.finished) return 1e9 - p.totalTime - (p.penalty || 0);     // arrivés : classés au temps + pénalités
  let sa = track.s[p.ti];
  if (p.lap === 0 && p.sector === 0 && sa > track.length * 0.5) sa -= track.length; // encore derrière la ligne de départ
  return p.lap * track.length + sa;
}

function computeStandings() {
  standings = DRIFT ? driftOrder() : cars.slice().sort((a, b) => progress(b) - progress(a));
  standings.forEach((c, i) => { c.rank = i + 1; });
}

// Message radio quand un pilote humain gagne ou perd une place (après confirmation pour éviter les allers-retours)
function rankToasts() {
  if (stepCount % 20 !== 0 || gameTime < 5000) return;
  for (const h of humans) {
    const r = h.rank;
    const m = rankMemo[h.hudId] || (rankMemo[h.hudId] = { shown: r, pend: r, n: 0 });
    if (r === m.pend) m.n++; else { m.pend = r; m.n = 1; }
    if (m.n >= 2 && m.pend !== m.shown) {
      const up = m.pend < m.shown;
      toast(`${h.name} · ${up ? (DRIFT ? L("Place gained: ", "Place gagnée : ") : L("Overtake! ", "Dépassement ! ")) : L("Position lost: ", "Place perdue : ")}P${m.pend}`, up ? "good" : "warn", 2200);
      m.shown = m.pend;
    }
  }
}

/* ---------- Voitures arrivées : elles ralentissent, s'effacent puis disparaissent de la piste ----------
   (elles restent dans le classement et les résultats ; ta propre voiture reste affichée) */
const DESPAWN_DELAY = 2500, DESPAWN_FADE = 1000;
function fadeOf(c) {
  if (!c.finished || c.human || c.finishedAt === undefined) return 1;
  return clamp(1 - (gameTime - c.finishedAt - DESPAWN_DELAY) / DESPAWN_FADE, 0, 1);
}

/* ---------- Un pas de simulation ---------- */
function physicsStep() {
  gameTime += STEP * 1000;
  stepCount++;

  for (const p of cars) {
    if (p.finished && p.finishedAt === undefined) p.finishedAt = gameTime;
    p.gone = fadeOf(p) <= 0;
  }
  const live = cars.filter((p) => !p.gone);

  for (const p of live) { p.px = p.x; p.py = p.y; p.pa = p.angle; }
  for (const p of live) updateAero(p);

  for (const p of live) {
    if (p.bot && DRIFT) updateDriftBot(p);
    else if (p.bot) updatePlayer(p, botControls(p));
    else if (p === player1) updatePlayer(p, { forward: "keyw", backward: "keys", left: "keya", right: "keyd", hand: "space" }, 0);
    else updatePlayer(p, { forward: "arrowup", backward: "arrowdown", left: "arrowleft", right: "arrowright", hand: "shiftright" }, 1);
  }

  carCollisions();

  for (const p of live) { emitSkid(p); if (DRIFT) driftSmoke(p); }
  updateParticles();

  for (const p of live) {
    updateGear(p);
    emitEffects(p);
    p.shake *= 0.9;
    if (p.velocity > 4.8) p.shake = Math.max(p.shake, 0.3);
    if (p.human) {
      p.leadX += (p.vx * CAM_LEAD - p.leadX) * 0.05;
      p.leadY += (p.vy * CAM_LEAD - p.leadY) * 0.05;
      const zt = DRIFT ? 1.95 - 0.6 * Math.min(1, p.velocity / 2.6)         // drift : plus lent, caméra plus proche
        : CAM_ZOOM_SLOW + (CAM_ZOOM_FAST - CAM_ZOOM_SLOW) * Math.min(1, p.velocity / TOP_REF);
      p.zoom += (zt - p.zoom) * 0.02;
    }
  }

  for (const p of cars) {
    trackLimits(p);
    if (OPT.tyres && p.human && p.wear > 0.7 && !p.warnedWear) { p.warnedWear = true; toast(`${p.name} · ${L("Worn tyres: box, box!", "Pneus usés : rentre aux stands !")}`, "warn", 3000); }
  }
  if (timeTrial && started && !player1.finished) ghost.rec.push(player1.x, player1.y, player1.angle);

  for (const p of cars) handleSectors(p, p.hudId);
  if (stepCount % 4 === 0) computeStandings();
  rankToasts();
  checkRaceEnd();
}

/* ---------- Secteurs et tours ---------- */
// La voiture a-t-elle franchi la ligne (dans le bon sens) pendant cette mise à jour ?
function crossedGate(p, g) {
  const dx = p.x - p.px, dy = p.y - p.py;
  if (dx * g.tx + dy * g.ty <= 0) return false;
  const s1 = (p.px - g.x) * g.tx + (p.py - g.y) * g.ty;
  const s2 = (p.x - g.x) * g.tx + (p.y - g.y) * g.ty;
  if (!(s1 < 0 && s2 >= 0)) return false;
  const t = s1 / (s1 - s2);
  const cx = p.px + dx * t, cy = p.py + dy * t;
  const lat = (cx - g.x) * g.nx + (cy - g.y) * g.ny;
  // ligne d'arrivée : du côté des stands, elle traverse aussi la voie (sinon le tour avec arrêt n'est pas compté)
  return Math.abs(lat) < (g.hwPit && lat * PIT_SIDE > 0 ? g.hwPit : g.hw);
}

function setSector(prefix, index, time, player) {
  const isBest = time < player.bestSectors[index];
  if (isBest) player.bestSectors[index] = time;
  if (!prefix) return;                                   // les bots n'ont pas de HUD
  const el = document.querySelector(`#${prefix}_s${index + 1}`);
  el.textContent = `S${index + 1} ${(time / 1000).toFixed(2)}`;
  el.className = isBest ? "pb" : "done";
}

function handleSectors(player, prefix) {
  if (player.finished) return;
  const gates = track.gates;

  if (player.sector === 0 && crossedGate(player, gates[0])) {
    player.sector = 1;
    player.sectorTimes[0] = gameTime - player.lapStart;
    for (const i of prefix ? [2, 3] : []) {
      const el = document.querySelector(`#${prefix}_s${i}`);
      el.textContent = `S${i} --`;
      el.className = "";
    }
    setSector(prefix, 0, player.sectorTimes[0], player);
  }

  if (player.sector === 1 && crossedGate(player, gates[1])) {
    player.sector = 2;
    player.sectorTimes[1] = gameTime - player.lapStart - player.sectorTimes[0];
    setSector(prefix, 1, player.sectorTimes[1], player);
  }

  if (player.sector === 2 && crossedGate(player, gates[2])) {
    player.sector = 0;
    player.sectorTimes[2] = gameTime - player.lapStart - player.sectorTimes[0] - player.sectorTimes[1];
    setSector(prefix, 2, player.sectorTimes[2], player);

    const lapTime = player.sectorTimes[0] + player.sectorTimes[1] + player.sectorTimes[2];
    player.lap++;
    player.lastLap = lapTime;
    const prevBest = player.bestLap;
    const isBest = prevBest === null || lapTime < prevBest;
    if (isBest) player.bestLap = lapTime;
    if (player.human && !freeRide) {                     // (balade libre : pas de chrono)
      const d = prevBest === null ? "" : `  (${lapTime >= prevBest ? "+" : "−"}${(Math.abs(lapTime - prevBest) / 1000).toFixed(2)})`;
      toast(`${player.name} · ${L("Lap", "Tour")} ${player.lap}${L(":", " :")} ${fmt(lapTime)}${d}${isBest ? L(" · best lap", " · meilleur tour") : ""}`, isBest ? "purple" : "info", 3200);
      Sound.radio(isBest);
      if (player.lap === totalLaps - 1) setTimeout(() => toast(L("Final lap!", "Dernier tour !"), "good", 2200), 900);
      const rkey = recordKey(weather), rec = records[rkey];
      if (!DRIFT && (!rec || lapTime < rec)) {             // (drift : records de points, voir drift.js)
        records[rkey] = lapTime;
        storeSet(RECORDS_KEY, records);
        player.newRecord = true;
        if (rec) setTimeout(() => toast(L("New lap record!", "Nouveau record du circuit !"), "purple", 3400), 1200);
      }
      if (timeTrial && player === player1) {
        if (isBest) { ghost.play = ghost.rec.slice(); ghost.dur = lapTime; }
        ghost.rec = [];
      }
    }
    player.totalTime += lapTime;
    player.lapStart = gameTime;
    player.sectorTimes = [0, 0, 0];
    if (player.brain) botLapDone(player);                // bots : mesure de l'usure + stratégie revue

    if (player.human && pitMandatory() && !player.pitStops && player.lap === totalLaps - 1) {
      setTimeout(() => toast(`${player.name} · ${L(`Mandatory pit stop not made: +${PIT_MISS_PENALTY / 1000} s at the finish!`, `Arrêt aux stands obligatoire non fait : +${PIT_MISS_PENALTY / 1000} s à l'arrivée !`)}`, "warn", 3500), 1800);
    }
    if (player.lap >= totalLaps) {
      player.finished = true;
      if (pitMandatory() && !player.pitStops) {           // arrêt obligatoire oublié : pénalité
        player.penalty += PIT_MISS_PENALTY;
        if (player.human) setTimeout(() => toast(`${player.name} · ${L(`+${PIT_MISS_PENALTY / 1000} s penalty: no pit stop`, `Pénalité +${PIT_MISS_PENALTY / 1000} s : pas d'arrêt aux stands`)}`, "warn", 3500), 1200);
      }
      if (player.human) toast(L("Chequered flag!", "Drapeau à damier !"), "good", 3000);
      if (prefix) document.querySelector(`#${prefix}_hud`).classList.add("finished");
    }
  }
}

/* ---------- Fin de course ----------
   Comme en F1 : dès que le premier pilote franchit la ligne d'arrivée, les autres ont FINISH_WINDOW pour finir.
   La course s'arrête quand ce délai est écoulé, ou plus tôt si tout le monde (bots compris) a fini.
   Les pilotes qui n'ont pas fini sont classés d'après la distance parcourue (voir endRace). */
const FINISH_WINDOW = 30000, FINISH_WINDOW_DRIFT = 60000;      // drift : on joue les points, pas le temps
const finishWindow = () => (DRIFT ? FINISH_WINDOW_DRIFT : FINISH_WINDOW);
let firstFinishAt = null;             // instant où le premier pilote a fini (remis à zéro par resetRace)
function checkRaceEnd() {
  if (raceOver) return;
  if (firstFinishAt === null) {
    if (!cars.some((c) => c.finished)) return;
    firstFinishAt = gameTime;
    if (!humans.every((h) => h.finished)) toast(L(`The ${DRIFT ? "first car" : "winner"} has crossed the line: ${finishWindow() / 1000} s to finish!`, `Le ${DRIFT ? "premier" : "vainqueur"} a franchi la ligne : ${finishWindow() / 1000} s pour finir !`), "warn", 3500);
  }
  if (cars.every((c) => c.finished || c.left) || gameTime - firstFinishAt >= finishWindow()) {
    raceOver = true;
    raceOverAt = gameTime;
  }
}
// Secondes restantes avant l'arrêt de la course (null tant que personne n'a fini)
function finishCountdown() {
  if (firstFinishAt === null || raceOver) return null;
  return Math.max(0, Math.ceil((finishWindow() - (gameTime - firstFinishAt)) / 1000));
}

function endRace() {
  cancelAnimationFrame(loopID);
  if (DRIFT) for (const c of cars) if (!c.remote) bankDrift(c);          // combos en cours : encaissés
  stopRumble();
  gameBox.hidden = true;

  const eff = (c) => (c.finished ? c.totalTime + c.penalty : Infinity);     // temps + pénalités
  const list = DRIFT ? driftOrder() : cars.slice().sort((a, b) => {
    if (eff(a) !== eff(b)) return eff(a) - eff(b);
    return progress(b) - progress(a);
  });
  const leader = list[0];
  const fastest = cars.filter((c) => c.bestLap !== null).sort((a, b) => a.bestLap - b.bestLap)[0];
  Sound.fanfare();

  const newBest = DRIFT && humans.map((h) => saveDriftBest("race", driftScore(h))).some(Boolean);
  const rows = list.map((c, i) => {
    if (DRIFT) return `
    <tr class="${c.human ? "me" : ""}">
      <td>${i + 1}</td>
      <td><span class="dot" style="background:${c.color}"></span>${c.name}</td>
      <td>${numFmt(driftScore(c))}</td>
      <td>${numFmt(driftOf(c).best)}</td>
    </tr>`;
    const pen = c.penalty ? ` <small>(+${c.penalty / 1000}s)</small>` : "";
    const time = c.finished
      ? (i === 0 ? fmt(eff(c)) : "+" + ((eff(c) - eff(leader)) / 1000).toFixed(3)) + pen
      : `${L("Lap", "Tour")} ${Math.min(c.lap + 1, totalLaps)} / ${totalLaps}`;
    return `
    <tr class="${c.human ? "me" : ""}">
      <td>${i + 1}</td>
      <td><span class="dot" style="background:${c.color}"></span>${c.name}</td>
      <td>${time}</td>
      <td>${fmt(c.bestLap)}${fastest === c ? " " + FL_TAG : ""}</td>
      ${OPT.tyres ? `<td>${c.pitStops}</td>` : ""}
    </tr>`;
  }).join("");
  const rec = newBest ? `<p class="recordLine">${L("New best score on this circuit:", "Nouveau record de points sur ce circuit :")} ${numFmt(driftBest(circuit.id).race)}</p>` : humans.some((h) => h.newRecord) ? `<p class="recordLine">${L("New lap record:", "Nouveau record du circuit :")} ${fmt(records[recordKey(weather)])}</p>` : "";

  results.innerHTML = `
    <h1>${DRIFT ? L("Drift battle over", "Bataille de drift terminée") : L("Race over", "Course terminée")}</h1>
    <h2>${L("Winner:", "Gagnant :")} ${leader.name}</h2>
    ${rec}
    <div class="tableWrap"><table>
      <thead><tr><th>Pos.</th><th>${L("Driver", "Pilote")}</th><th>${DRIFT ? "Points" : L("Time", "Temps")}</th><th>${DRIFT ? L("Best combo", "Meilleur combo") : L("Best lap", "Meilleur tour")}</th>${OPT.tyres ? `<th>${L("Stops", "Stands")}</th>` : ""}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <button class="btn" id="replay">${L("Race again", "Rejouer")}</button>
    <button class="btn ghostBtn" id="toMenu">Menu</button>
  `;
  results.hidden = false;
  document.querySelector("#replay").addEventListener("click", restartRace);
  document.querySelector("#toMenu").addEventListener("click", () => location.reload());
  document.querySelector("#replay").focus();
}
