"use strict";

/* =========================================================
   Pilotes IA : de vrais bots qui conduisent avec la MÊME physique que toi
   (ils freinent, patinent, glissent, tapent les murs, s'aspirent, doublent...)
   ========================================================= */
function makeBotBrain(skill, diff) {
  const s = clamp(skill, 0, 1);
  // part de la trajectoire idéale suivie : les meilleurs prennent toute la corde, les autres un peu moins
  const mix = Math.round(clamp(0.7 + 0.3 * s + 0.15 * (diff.attack || 0), 0, 1) * 20) / 20;
  const plan = botRacePlan(diff, mix);         // sa trajectoire + sa vitesse conseillée (track.js)
  return {
    skill,
    pace: (0.9 + 0.1 * skill) * diff.pace * (weather === "rain" ? 0.96 : 1),   // les bots lents roulent ~10 % moins vite
    mix,
    aggr: 0.3 + Math.random() * 0.7,              // envie de doubler
    mistakeProb: diff.mistake * (1.3 - skill),    // risque d'erreur par virage
    reaction: (120 + Math.random() * 330) * (1 - 0.7 * (diff.attack || 0)),   // temps de réaction au départ (ms)
    launch: 0.78 + Math.random() * 0.22,          // qualité du départ (patinage, embrayage) : 1 = parfait
    profile: plan.prof,                           // vitesse conseillée sur SA trajectoire (plus agressive à haut niveau)
    line: plan.line,
    brakeK: (1 + 0.3 * (diff.attack || 0)) * (diff.perf || 1),
    gain: 10 + 30 * (diff.attack || 0),           // gaz francs : on remet plein gaz plus tôt
    perf: diff.perf || 1,                         // bonus d'adhérence / moteur (lu par la physique, car.js)
    passSide: Math.random() < 0.5 ? -1 : 1,
    bias: (Math.random() - 0.5) * 6,
    lineOff: 0, stuck: 0, recover: 0, mistake: 1, lastCorner: -1,
    mode: "race", pitEndLap: Infinity                          // stratégie pneus : voir planTyres()
  };
}

// Vitesse max tenable si le bot garde le décalage latéral `off` (px) sur la portion à venir (ex. bloqué à
// l'extérieur par une voiture à côté) : même formule d'adhérence que la physique, avec la place pour freiner.
// Courbure d'une ligne parallèle au centre décalée de o : k / (1 - k·o).
function offsetSpeedCap(bot, off) {
  const br = bot.brain, N = track.N, v = bot.velocity;
  const dec = (weather === "rain" ? 0.022 : 0.032) * br.brakeK * 0.9;
  const mu = 0.92 * br.perf * (weather === "rain" ? WET_GRIP : 1);
  const H = Math.min(160, Math.ceil(v * v / (2 * dec) / DS) + 12);
  let cap = Infinity;
  for (let m = 2; m <= H; m += 2) {
    const i = (bot.ti + m) % N, k = track.k[i];
    const ko = k / Math.max(0.3, 1 - k * off);
    const mb = mu * track.bank[i];
    const d = Math.abs(ko) - mb * DOWNFORCE * AIR_DENSITY;
    if (d <= 1e-6) continue;
    const vmax = Math.sqrt(mb * GRIP_BASE / d);
    cap = Math.min(cap, Math.sqrt(vmax * vmax + 2 * dec * m * DS));
  }
  return cap;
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

  // Trajectoire idéale (track.line : extérieur - corde - extérieur), suivie à `mix` près selon le niveau
  const ahead = Math.round((24 + v * 26) / DS);
  const j = (i0 + ahead) % N;
  const lineAt = (i) => (br.line ? br.line[i] * br.mix : 0);
  const straight = 1 - clamp(Math.abs(lineAt(j)) / Math.max(1, lim), 0, 1);
  let ideal = clamp(lineAt(j) + br.bias * straight, -lim, lim);        // petite préférence perso en ligne droite

  // Départ : chacun sa trajectoire (sa file, son envol) avant de rejoindre la ligne idéale avant le 1er virage
  if (br.p0 === undefined) {
    br.p0 = progress(bot);
    br.start = started && gameTime < 2000 && br.reaction > 0;               // pas en qualifs (départ lancé)
    br.lane = clamp(lat * (1.4 + Math.random() * 1.2) + (Math.random() - 0.5) * lim * 0.6, -lim, lim);
    br.merge = 180 + Math.random() * 520;                                    // distance avant de rejoindre la ligne
  }
  if (br.start) {
    const run = progress(bot) - br.p0;
    const f = clamp((run - 40) / br.merge, 0, 1);
    ideal = br.lane + (ideal - br.lane) * f * f * (3 - 2 * f);
    if (f >= 1 || bot.lap > 0) br.start = false;
  }

  // Trafic : on regarde les voitures PHYSIQUEMENT proches (abscisse sur la piste, donc aussi les retardataires)
  //  - à côté (elles se chevauchent) : chacune garde son côté, on ne se rabat pas dessus
  //  - devant dans notre ligne : on garde la distance pour freiner, et on tente de doubler si on va plus vite
  const L = track.length, sMe = track.s[i0];
  const SIDE = 24;                                                           // écart latéral minimal (rayon de choc : 18)
  let lo = -lim, hi = lim, squeezeV = Infinity;
  let front = null, frontGap = 1e9, frontLat = 0;
  for (const c of cars) {
    if (c === bot || c.finished || c.gone) continue;                         // voitures arrivées : fantômes, on les ignore
    let ds = track.s[c.ti] - sMe;
    if (ds > L / 2) ds -= L; else if (ds < -L / 2) ds += L;
    if (ds < -40 || ds > 260) continue;
    const cl = latOf(c);
    if (Math.abs(cl) > TRACK_HALF_W + 8 && br.mode === "race") continue;    // dans la voie des stands
    const dl = cl - lat;
    if (Math.abs(ds) < CAR_LENGTH + 4) {
      if (Math.abs(dl) > SIDE + 24) continue;
      if (dl > 2 || (Math.abs(dl) <= 2 && br.passSide < 0)) hi = Math.min(hi, cl - SIDE);
      else lo = Math.max(lo, cl + SIDE);
      if (ds > 0) squeezeV = Math.min(squeezeV, c.velocity);                // seules celles un peu devant nous imposent de céder
    } else if (ds > 0 && ds < frontGap && (Math.abs(dl) < SIDE || Math.abs(cl - br.lineOff) < SIDE)) {
      front = c; frontGap = ds; frontLat = cl;
    }
  }
  let vCap = Infinity;
  if (front) {
    const vf = front.velocity;
    // freinage possible derrière elle (décélération modérée : marge pour sa propre manœuvre)
    vCap = Math.sqrt(vf * vf + 2 * 0.024 * Math.max(0, frontGap - CAR_LENGTH - 6));
    // dépassement : on se décale si on est plus rapide, assez près, et pas en plein virage
    const faster = v > vf + 0.05 || br.pace * (br.profile[j] || 1) > vf * 1.03;
    if (faster && frontGap < 70 + 110 * br.aggr && Math.abs(track.k[j]) < 0.004) {
      let dir = frontLat - lat > 6 ? -1 : frontLat - lat < -6 ? 1 : br.passSide;
      if (Math.abs(frontLat + dir * (SIDE + 4)) > lim) dir = -dir;           // pas de place de ce côté
      const want = frontLat + dir * (SIDE + 4);
      if (Math.abs(want) <= lim) ideal = want;
    }
  }
  let off = clamp(ideal, -lim, lim);
  if (lo > hi) {                                                             // coincé entre deux voitures :
    off = (lo + hi) / 2;                                                     // celui qui est derrière lève le pied
    if (squeezeV < Infinity) vCap = Math.min(vCap, Math.max(0.3, squeezeV - 0.12));
  } else off = clamp(off, lo, hi);
  // hors de sa trajectoire (bloqué à l'extérieur ou à l'intérieur) : vitesse du virage sur la ligne réellement suivie
  if (Math.abs(off - ideal) > 8 && br.mode === "race") vCap = Math.min(vCap, offsetSpeedCap(bot, off) * Math.min(1, br.pace));
  if (bot.zone >= 2 && br.mode === "race") { off = clamp(lat * 0.5, -lim, lim); vCap = Math.min(vCap, 1.4); }   // hors piste : on revient doucement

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
  br.lineOff += (off - br.lineOff) * 0.14;
  if (br.mode === "race" && lo <= hi) br.lineOff = clamp(br.lineOff, lo, hi);   // jamais vers une voiture à côté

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
  else if (gameTime < br.reaction + 1600 && bot.lap === 0) throttle *= br.launch;   // envol plus ou moins réussi
  return { ai: { throttle, brake, steer } };
}
