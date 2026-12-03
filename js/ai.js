"use strict";

/* =========================================================
   Pilotes IA : de vrais bots qui conduisent avec la MÊME physique que toi
   (ils freinent, patinent, glissent, tapent les murs, s'aspirent, doublent...)
   ========================================================= */
function makeBotBrain(skill, diff) {
  return {
    skill,
    pace: (0.9 + 0.1 * skill) * diff.pace * (weather === "rain" ? 0.96 : 1),   // les bots lents roulent ~10 % moins vite
    lineSkill: 0.6 + 0.4 * skill,                 // précision de la trajectoire
    aggr: 0.3 + Math.random() * 0.7,              // envie de doubler
    mistakeProb: diff.mistake * (1.3 - skill),    // risque d'erreur par virage
    reaction: (120 + Math.random() * 330) * (1 - 0.7 * (diff.attack || 0)),   // temps de réaction au départ (ms)
    profile: botSpeedProfile(diff),               // vitesse conseillée (plus agressive à haut niveau)
    gain: 10 + 30 * (diff.attack || 0),           // gaz francs : on remet plein gaz plus tôt
    perf: diff.perf || 1,                         // bonus d'adhérence / moteur (lu par la physique, car.js)
    passSide: Math.random() < 0.5 ? -1 : 1,
    bias: (Math.random() - 0.5) * 8,
    lineOff: 0, stuck: 0, recover: 0, mistake: 1, lastCorner: -1,
    mode: "race", pitEndLap: Infinity                          // stratégie pneus : voir planTyres()
  };
}

/* =========================================================
   Stratégie pneus des bots
   À chaque passage sur la ligne, le bot recalcule la meilleure stratégie pour les tours restants :
   0, 1 ou 2 arrêts, quel pneu, et à quel tour s'arrêter. Il compare le temps total estimé :
   - rythme selon le pneu (adhérence : tendre > médium > dur) et selon l'usure (l'adhérence s'effondre en fin de vie)
   - temps perdu dans la voie des stands
   L'usure par tour est d'abord estimée d'après le circuit, puis MESURÉE par le bot tour après tour.
   ========================================================= */
const WEAR_PER_PX = 6.5e-6;                 // usure par px parcouru pour un pneu d'usure 1 (mesurée en simulation)

function tyreLapFactor(comp, w) {           // temps au tour relatif (1 = médium neuf)
  const g = COMPOUNDS[comp].grip * (1 - 0.28 * Math.min(1, w) * Math.min(1, w));
  return 1 + 0.6 * (1 / Math.sqrt(g) - 1) + (w > 0.92 ? 0.06 * (w - 0.92) / 0.08 : 0);   // au-delà : risque de crevaison / tête-à-queue
}

function pitLossLaps() {                    // temps perdu par un arrêt, en fraction de tour
  const lane = PIT_S1 - PIT_S0;
  const lapSec = track.length / (4.2 * 60);
  const sec = lane / (PIT_LIMIT * 60) - lane / (4.2 * 60) + PIT_TIME / 1000 + 4.5;     // limiteur + arrêt + freinage/relance (≈ 19 s mesurées)
  return sec / lapSec;
}

// Meilleur plan pour R tours restants. c0/w0 : pneu monté et son usure (c0 = -1 : choix libre au départ)
// other : règle des 2 pneus. -2 = pas de contrainte ; -1 = le plan doit contenir 2 pneus différents ;
// x >= 0 = seul le pneu x a été utilisé jusqu'ici, le plan doit en contenir un autre
function bestTyrePlan(R, c0, w0, rate, bias, other) {
  const ok = (list) => other === -2 || (other === -1 ? new Set(list).size > 1 : list.some((c) => c !== other));
  const comps = [0, 1, 2];
  const cum = (c, w, L) => { let s = 0; for (let l = 0; l < L; l++) s += tyreLapFactor(c, w + rate[c] * (l + 0.5)); return s + bias[c] * L; };
  // tables : coût d'un relais neuf de n tours, pour chaque pneu
  const fresh = comps.map((c) => { const a = [0]; for (let n = 1; n <= R; n++) a.push(a[n - 1] + tyreLapFactor(c, rate[c] * (n - 0.5)) + bias[c]); return a; });
  const loss = pitLossLaps();
  let best = { cost: Infinity };
  for (const s0 of c0 >= 0 ? [c0] : comps) {
    const first = []; for (let n = 0; n <= R; n++) first.push(c0 >= 0 ? cum(s0, w0, n) : fresh[s0][n]);
    if (first[R] < best.cost && ok([s0])) best = { cost: first[R], start: s0, stops: [] };              // sans arrêt
    for (let L0 = 1; L0 < R; L0++) {
      for (const c1 of comps) {
        const one = first[L0] + loss + fresh[c1][R - L0];
        if (one < best.cost && ok([s0, c1])) best = { cost: one, start: s0, stops: [{ after: L0, comp: c1 }] };   // 1 arrêt
        for (let L1 = 1; L0 + L1 < R; L1++) {
          for (const c2 of comps) {
            const two = first[L0] + fresh[c1][L1] + 2 * loss + fresh[c2][R - L0 - L1];
            if (two < best.cost && ok([s0, c1, c2])) best = { cost: two, start: s0, stops: [{ after: L0, comp: c1 }, { after: L0 + L1, comp: c2 }] };   // 2 arrêts
          }
        }
      }
    }
  }
  if (best.cost === Infinity) return bestTyrePlan(R, c0, w0, rate, bias, -2);   // règle impossible à tenir (1 tour restant…)
  return best;
}
// Règle F1 : en course sèche d'au moins 6 tours, il faut utiliser 2 types de pneus différents
const TYRE_RULE_LAPS = 6;

// (Re)calcule la stratégie d'un bot. initial = au départ : choisit aussi le pneu de départ.
function planTyres(bot, initial) {
  const br = bot.brain;
  if (!br || !track) return;
  if (!OPT.tyres) { br.pitEndLap = Infinity; return; }
  if (br.wearBase === undefined) {
    br.wearBase = WEAR_PER_PX * track.length * (0.9 + 0.2 * Math.random());     // estimation avant mesure
    br.tyreBias = [0, 1, 2].map(() => (Math.random() - 0.5) * 0.025);           // préférences propres à chaque équipe (± 1,2 %)
    br.used = new Set();
  }
  const R = totalLaps - bot.lap;
  if (R <= 0) { br.pitEndLap = Infinity; return; }
  const rate = [0, 1, 2].map((c) => br.wearBase * COMPOUNDS[c].wear);
  if (!initial) br.used.add(bot.comp);
  const rule = totalLaps >= TYRE_RULE_LAPS && weather !== "rain";
  const other = !rule || br.used.size > 1 ? -2 : initial ? -1 : [...br.used][0];
  const plan = bestTyrePlan(R, initial ? -1 : bot.comp, initial ? 0 : bot.wear, rate, br.tyreBias, other);
  if (initial) { bot.comp = plan.start; bot.tyreGrip = COMPOUNDS[bot.comp].grip; br.used.add(bot.comp); }
  const next = plan.stops[0];
  br.pitEndLap = next ? bot.lap + next.after : Infinity;     // rentrer aux stands à la fin de ce tour-là
  br.plan = plan.stops.map((s) => ({ lap: bot.lap + s.after, comp: s.comp }));
  bot.nextComp = next ? next.comp : bot.comp;
}

// Passage sur la ligne : on mesure l'usure du tour écoulé et on revoit la stratégie
function botLapDone(bot) {
  const br = bot.brain;
  if (!br || !OPT.tyres) return;
  if (br.lapWear0 !== undefined && br.lapStops0 === bot.pitStops && bot.lap > 1) {
    const measured = (bot.wear - br.lapWear0) / COMPOUNDS[bot.comp].wear;
    if (measured > 0) br.wearBase = br.wearBase * 0.5 + measured * 0.5;
  }
  br.lapWear0 = bot.wear; br.lapStops0 = bot.pitStops;
  planTyres(bot, false);
}

function latOf(c) {
  const i = c.ti;
  return (c.x - track.x[i]) * track.nx[i] + (c.y - track.y[i]) * track.ny[i];
}

// Le "cerveau" : lit la situation et renvoie des commandes (gaz, frein, volant) comme le ferait un joueur
function botControls(bot) {
  const br = bot.brain, N = track.N;
  const i0 = bot.ti;
  const v = bot.velocity;
  const lat = latOf(bot);
  const lim = TRACK_HALF_W - 10;
  const rs = track.sRel[i0];

  // Stratégie : si les pneus sont usés, on rentre aux stands au prochain passage
  if (br.mode === "race") {
    // la stratégie dit de s'arrêter à la fin de ce tour (ou pneus à l'agonie) -> on entre dans la voie des stands
    const due = bot.lap + 1 >= br.pitEndLap || (bot.wear > 0.95 && bot.lap < totalLaps - 1);
    if (OPT.tyres && !bot.finished && due && bot.pitStops < 4 && rs > PIT_S0 - 200 && rs < PIT_S0 - 110) br.mode = "in";
  } else if (br.mode === "in" && bot.pitDone) {
    br.mode = "out"; bot.pitDone = false;
  } else if (br.mode === "out" && rs > PIT_S1 - 80) {
    br.mode = "race";
  }
  if (br.mode !== "race" && (rs > PIT_S1 || rs < PIT_S0 - 320)) br.mode = "race";

  // Marche arrière pour se dégager (voiture bloquée contre un mur / en tête-à-queue)
  const jj = (i0 + 10) % N;
  const dLine = wrapA(Math.atan2(track.y[jj] - bot.y, track.x[jj] - bot.x) - bot.angle);
  if (br.recover > 0) {
    br.recover--;
    return { ai: { throttle: 0, brake: 1, steer: -clamp(dLine * 2, -1, 1) } };
  }
  if (started && gameTime > 3000 && v < 0.12 && !bot.finished && !bot.pitMode) br.stuck++; else br.stuck = 0;
  if (br.stuck > 90) { br.recover = 110; br.stuck = 0; }

  // Ligne idéale : on se décale vers l'intérieur du virage à venir
  const ahead = Math.round((24 + v * 26) / DS);
  const j = (i0 + ahead) % N;
  let kAvg = 0;
  for (let m = -10; m <= 40; m += 5) kAvg += track.k[(j + m + N) % N];
  kAvg /= 11;
  let off = clamp(kAvg * 9000 * br.lineSkill + br.bias, -lim, lim);

  // Trafic : voiture devant (on la double si on peut), voitures à côté (on laisse de la place)
  const myProg = progress(bot);
  let front = null, frontGap = 1e9, side = 0;
  for (const c of cars) {
    if (c === bot || c.finished) continue;                                     // voitures arrivées : fantômes, on les ignore
    const ds = progress(c) - myProg;
    const dl = latOf(c) - lat;
    if (ds > 0 && ds < 170 && Math.abs(dl) < 34 && ds < frontGap) { front = c; frontGap = ds; }
    if (Math.abs(ds) < 26 && Math.abs(dl) < 32) side += (dl > 0 ? -1 : dl < 0 ? 1 : br.passSide) * (32 - Math.abs(dl));
  }
  let vCap = Infinity;
  if (front) {
    const fl = latOf(front);
    const dl = fl - lat;
    let dir = dl > 6 ? -1 : dl < -6 ? 1 : br.passSide;
    if (Math.abs(fl + dir * 29) > lim + 4) dir = -dir;                       // pas de place de ce côté
    const wantLat = clamp(fl + dir * 29, -lim, lim);
    const commit = frontGap < 70 + 90 * br.aggr;
    if (commit && Math.abs(track.k[j]) < 0.0035) off = wantLat;               // pas de dépassement dans une épingle
    // vitesse permettant encore de freiner derrière la voiture de devant (l'ancienne formule bloquait
    // les bots sur la grille tant que la voiture devant eux n'avait pas démarré)
    if (frontGap < 60 && Math.abs(dl) < 22) vCap = front.velocity * (1 + 0.04 * br.aggr) + Math.sqrt(2 * 0.025 * Math.max(0, frontGap - 22));
  }
  off = clamp(off + side * 0.6, -lim, lim);
  if (bot.zone >= 2 && br.mode === "race") { off = 0; vCap = Math.min(vCap, 1.4); }   // hors piste : on revient doucement

  // Dans les stands : on file dans la voie, on freine jusqu'au limiteur et on s'arrête dans son emplacement
  let vPit = Infinity;
  if (br.mode !== "race") {
    const bay = track.bays[bot.bay];
    off = off + ((TRACK_HALF_W + 20) * PIT_SIDE - off) * clamp((rs - (PIT_S0 - 260)) / 200, 0, 1);   // on glisse progressivement vers la voie
    if (br.mode === "out" && rs > PIT_S1 - 140) off = 0;                       // on se réinsère en bout de voie
    vPit = Math.sqrt(PIT_LIMIT * PIT_LIMIT + 2 * 0.03 * Math.max(0, PIT_S0 + 20 - rs));
    if (rs > PIT_S0) vPit = Math.min(vPit, PIT_LIMIT * 0.92);
    if (br.mode === "in" && bay) {
      const ds = bay.sRel - rs;
      if (ds > -3) vPit = Math.min(vPit, Math.sqrt(2 * 0.012 * Math.max(0, ds - 6)) + 0.03);
      if (ds < 10 && ds > -14 && v < 0.3 && bot.pitMode) return { ai: { throttle: 0, brake: 1, steer: 0 } };   // arrêt au stand
    }
  }
  br.lineOff += (off - br.lineOff) * 0.1;

  // Erreur de pilotage : parfois on aborde un virage trop vite
  for (let ci = 0; ci < track.corners.length; ci++) {
    const c = track.corners[ci];
    const d = (c.i - i0 + N) % N;
    if (d > 18 && d < 26 && br.lastCorner !== ci) {
      br.lastCorner = ci;
      br.mistake = c.r < 700 && Math.random() < br.mistakeProb ? 1.05 + Math.random() * 0.08 : 1;
    } else if (br.lastCorner === ci && ((i0 - c.i + N) % N) > 8 && ((i0 - c.i + N) % N) < 40) {
      br.mistake = 1;
    }
  }

  // Volant : on vise un point devant, avec amortissement ; contre-braquage si la voiture glisse
  const tx = track.x[j] + track.nx[j] * br.lineOff;
  const ty = track.y[j] + track.ny[j] * br.lineOff;
  const diff = wrapA(Math.atan2(ty - bot.y, tx - bot.x) - bot.angle);
  const Ld = Math.max(20, Math.hypot(tx - bot.x, ty - bot.y));
  const kappa = 1.25 * 2 * Math.sin(diff) / Ld;                              // poursuite pure : courbure à suivre
  let steer = Math.atan(WHEELBASE * kappa) / Math.max(0.012, bot.maxLock || 0.2) - bot.yawRate * 6;
  if (v > 1 && bot.skid > 0.3) {
    const dv = wrapA(Math.atan2(bot.vy, bot.vx) - bot.angle);
    steer = steer * 0.5 + clamp(dv * 3, -1, 1);
  }
  steer = clamp(steer, -1, 1);

  // Vitesse : profil de la piste x niveau du pilote x erreur éventuelle
  let vT = (br.profile || speedProfile)[(i0 + Math.round(v * 5)) % N] * br.pace * br.mistake * Math.sqrt(bot.tyreGrip);   // pneus usés = moins vite
  vT = Math.min(vT, vCap, vPit);
  if (br.mode === "race") vT *= 1 - Math.min(0.5, Math.max(0, Math.abs(diff) - 0.22) * 1.4);   // on lève le pied si on est vraiment de travers
  const err = vT - v;
  let throttle = err > 0.004 ? Math.min(1, err * br.gain) : 0;
  let brake = err < -0.02 ? Math.min(1, (-err - 0.02) * 14) : 0;
  if (throttle > 0 && bot.skid > 0.4) throttle *= 0.5;                         // on dose les gaz si ça patine
  if (gameTime < br.reaction) { throttle = 0; brake = 0; }                     // temps de réaction au départ
  return { ai: { throttle, brake, steer } };
}
