"use strict";

/* =========================================================
   Interface : messages radio, HUD des pilotes, classement en direct
   ========================================================= */
function toast(text, kind, ms) {
  if (!toastsEl || !OPT.radio) return;
  const el = document.createElement("div");
  el.className = "toast " + (kind || "info");
  el.textContent = text;
  toastsEl.appendChild(el);
  while (toastsEl.children.length > 3) toastsEl.removeChild(toastsEl.firstChild);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, ms || 2600);
}

// HUD d'un pilote en 2 parties :
// - en haut : la tour de chrono (position, tour, chrono du tour, secteurs, dernier / meilleur tour)
// - en bas : le tableau de bord de la voiture (régime, rapport, vitesse, DRS / aspiration / stands, pneus, glisse)
function buildHud(prefix, name) {
  const el = document.querySelector(`#${prefix === "p1" ? "hudP1" : "hudP2"}`);
  el.id = `${prefix}_hud`;
  el.innerHTML = `
    <div class="hudHead">
      <span class="pos" id="${prefix}_pos">1</span>
      <h2>${name}</h2>
      <span class="lap" id="${prefix}_lap">${L("Lap", "Tour")} 1 / ${totalLaps}</span>
    </div>
    <div class="cur" id="${prefix}_cur">0:00.000</div>
    <div class="sectors">
      <span id="${prefix}_s1">S1 --</span>
      <span id="${prefix}_s2">S2 --</span>
      <span id="${prefix}_s3">S3 --</span>
    </div>
    <div class="row">${DRIFT ? L("Last combo", "Dernier combo") : L("Last", "Dernier")} <b id="${prefix}_last">---</b></div>
    <div class="row">${DRIFT ? L("Best combo", "Meilleur combo") : L("Best", "Meilleur")} <b id="${prefix}_best">---</b></div>
  `;
  const old = document.querySelector(`#${prefix}_dash`);
  if (old) old.remove();
  const dash = document.createElement("div");
  dash.id = `${prefix}_dash`;
  dash.className = `dash ${prefix === "p1" ? "dashLeft" : "dashRight"}`;
  dash.innerHTML = `
    <div class="shift">${"<i></i>".repeat(10)}</div>
    <div class="dashMain">
      <b class="gear" id="${prefix}_gear">N</b>
      <div class="speedBox">
        <div class="speedNum"><b id="${prefix}_kmh">0</b><small>km/h</small></div>
        <div class="bar"><i id="${prefix}_bar"></i></div>
      </div>
    </div>
    <div class="chips">
      <span class="chip" id="${prefix}_drs">DRS</span>
      <span class="chip" id="${prefix}_draft">${L("TOW", "ASPI")}</span>
      <span class="chip" id="${prefix}_pit">PIT</span>
    </div>
    <div class="tyreRow">
      <b class="tyre" id="${prefix}_tyre">M</b>
      <div class="bar"><i id="${prefix}_wear"></i></div>
      <small id="${prefix}_wearTxt">0%</small>
    </div>
    <div class="slipRow"><span>${L("Slide", "Glisse")}</span><div class="bar"><i id="${prefix}_slip"></i></div></div>
  `;
  el.parentNode.insertBefore(dash, el.nextSibling);
  hudLeds[prefix] = Array.from(dash.querySelectorAll(".shift i"));
}

function renderHudFor(prefix, p, rank) {
  const $ = (id) => document.querySelector(`#${prefix}_${id}`);
  const shownLap = Math.min(p.lap + 1, totalLaps);
  const posEl = $("pos"), posHtml = `${rank}<small>/${cars.length}</small>`;
  if (posEl.dataset.v !== posHtml) { posEl.innerHTML = posHtml; posEl.dataset.v = posHtml; }   // (le mode chrono y écrit autre chose)
  $("lap").textContent = p.finished ? L("Finished!", "Arrivé !") : `${L("Lap", "Tour")} ${shownLap} / ${totalLaps}`;
  $("kmh").textContent = Math.round(p.velocity * KMH_PER_PX);
  $("gear").textContent = p.gear === 0 ? "R" : p.velocity < 0.03 && !p.thr ? "N" : p.gear;
  const lit = Math.max(0, Math.min(10, Math.round(((p.rpm - 0.78) / 0.22) * 10)));
  const leds = hudLeds[prefix];
  if (leds) for (let i = 0; i < leds.length; i++) leds[i].classList.toggle("on", i < lit);
  $("drs").className = "chip" + (p.drs ? " on" : p.drsAvail ? " ready" : "");
  $("draft").className = "chip" + (p.draft > 0.25 ? " on" : "");
  $("bar").style.width = Math.min(100, (p.velocity / TOP_REF) * 100) + "%";
  $("slip").style.width = Math.round(p.skid * 100) + "%";
  $("slip").classList.toggle("hot", p.skid > 0.6);
  const cmp = COMPOUNDS[p.comp];
  $("tyre").textContent = cmp.id;
  $("tyre").style.background = cmp.color;
  $("wear").style.width = Math.round(p.wear * 100) + "%";
  $("wear").classList.toggle("hot", p.wear > 0.7);
  $("wearTxt").textContent = Math.round(p.wear * 100) + "%";
  $("pit").className = "chip" + (p.pitTimer > 0 ? " on" : p.pitMode ? " ready" : "");
  $("pit").textContent = p.pitTimer > 0 ? `${Math.max(0, (PIT_TIME - p.pitTimer) / 1000).toFixed(1)}s` : "PIT";
  $("cur").textContent = p.finished ? fmt(p.totalTime + p.penalty) : fmt(gameTime - p.lapStart);
  $("last").textContent = fmt(p.lastLap);
  $("best").textContent = fmt(p.bestLap);
  if (DRIFT) {                                          // les points à la place du chrono
    const D = driftOf(p);
    $("cur").textContent = numFmt(driftScore(p)) + " pts";
    $("last").textContent = numFmt(D.last);
    $("best").textContent = numFmt(D.best);
    $("bar").style.width = Math.min(100, (p.velocity / 3.6) * 100) + "%";
    if (freeRide) $("lap").textContent = "Free ride";
  }
  for (let i = 0; i < 3; i++) {
    $("s" + (i + 1)).classList.toggle("active", !p.finished && p.sector === i);
  }
}

// Tableau du classement (mode 1 joueur : à la place du panneau P2)
function renderBoard() {
  if (!boardEl || !standings.length) return;
  const rows = standings.map((c, i) => {
    let txt;
    if (DRIFT) txt = numFmt(driftScore(c));
    else if (c.finished) txt = L("FIN", "FIN");
    else if (i === 0) txt = `${L("L", "T")}${Math.min(c.lap + 1, totalLaps)}`;
    else {
      const prev = standings[i - 1];
      if (prev.finished) {
        // la voiture devant a fini : écart = temps depuis son arrivée + temps estimé pour finir (ou tours restants)
        const rem = totalLaps * track.length - progress(c);
        txt = rem > track.length
          ? `+${Math.floor(rem / track.length)}${L("L", "T")}`
          : `+${(Math.max(0, gameTime - (prev.finishedAt ?? gameTime)) / 1000 + rem / 210).toFixed(1)}`;
      } else {
        const gap = progress(prev) - progress(c);
        txt = gap > track.length ? `+${Math.floor(gap / track.length)}${L("L", "T")}` : `+${(gap / 210).toFixed(1)}`;
      }
    }
    // pneu monté : lettre + anneau de la couleur du pneu, qui se vide avec l'usure ; nombre d'arrêts
    let tyre = "";
    if (OPT.tyres) {
      const cp = COMPOUNDS[c.comp] || COMPOUNDS[1];
      const life = Math.round(100 * (1 - clamp(c.wear || 0, 0, 1)));
      const letter = LANG === "fr" ? { S: "T", M: "M", H: "D" }[cp.id] || cp.id : cp.id;
      const stops = c.pitStops ? `<small>${c.pitStops}</small>` : "";
      tyre = c.pitMode && !c.finished
        ? `<u class="tpit">PIT</u>`
        : `<u class="tyre" style="--tc:${cp.color};--life:${life}%" title="${cp.name} · ${L("wear", "usure")} ${100 - life} % · ${c.pitStops || 0} ${L("stop(s)", "arrêt(s)")}">${letter}${stops}</u>`;
    }
    // limites de piste : pénalités cumulées (+5 s tous les 3 avertissements) et avertissements en cours
    let pen = "";
    if (c.penalty) pen += `<s class="pen" title="${L("Penalties:", "Pénalités :")} +${c.penalty / 1000} s (${L("added to the final time", "ajoutées au temps final")})">+${c.penalty / 1000}s</s>`;
    const w = (c.warns || 0) % 3;
    if (OPT.penalties && w && !c.finished) pen += `<s class="warn" title="${L("Track limits: warning", "Limites de piste : avertissement")} ${w}/3">${w}/3</s>`;
    return `<div class="brow${c.human ? " me" : ""}${c.gone ? " out" : ""}"><b>${i + 1}</b><i style="background:${c.color}"></i><span>${c.name}${pen}</span>${tyre}<em>${txt}</em></div>`;
  }).join("");
  boardEl.innerHTML = `<h2>${L("Standings", "Classement")}</h2>${rows}`;
}

function renderHud() {
  for (const h of humans) renderHudFor(h.hudId, h, h.rank || 1);
  const left = finishCountdown();                 // le premier a fini : compte à rebours avant l'arrêt de la course
  raceTimeEl.textContent = left === null ? fmt(gameTime) : `${L("Ends in", "Fin dans")} ${left} s`;
  raceTimeEl.classList.toggle("ending", left !== null);
  fpsEl.textContent = `${Math.round(fps)} FPS`;
  if (botEnabled && OPT.board && frameCount % 6 === 0) renderBoard();
}
