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
    profile: plan.prof,                           // vitesse max en chaque point sur SA trajectoire (physique de la voiture)
    geom: plan.geom,                              // sa trajectoire : décalage, cap et courbure en chaque point
    muL: plan.muL, muB: plan.muB,                 // part de l'adhérence exploitée (virage / freinage)
    perf: diff.perf || 1,                         // bonus d'adhérence / moteur (1 = même voiture que le joueur)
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
  const dec = BRAKE * br.muB * 0.6;
  const mu = br.muL * br.perf * (weather === "rain" ? WET_GRIP : 1);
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

// Prudence des bots : ils prévoient 15 % d'usure de plus que mesuré et évitent de finir un relais au-delà de 85 %
// (sur une course courte, un pneu ne dure que 2-3 tours : la moindre erreur d'estimation le menait à 100 %)
const TYRE_SAFE_WEAR = 0.85, WEAR_SAFETY = 1.15;
// Un arrêt coûte plus que son temps mesuré (trafic à la sortie, risque) : comme en F1, les bots n'en font
// un de plus que s'il rapporte nettement (sinon : 2 arrêts en tendres dès 20 tours)
const PIT_AVERSION = 2;
function tyreLapFactor(comp, w) {           // temps au tour relatif (1 = médium neuf)
  const g = COMPOUNDS[comp].grip * (1 - 0.28 * Math.min(1, w) * Math.min(1, w));
  return 1 + 0.6 * (1 / Math.sqrt(g) - 1) + (w > TYRE_SAFE_WEAR ? 0.3 * ((Math.min(1, w) - TYRE_SAFE_WEAR) / (1 - TYRE_SAFE_WEAR)) ** 2 : 0);   // au-delà : risque de crevaison / tête-à-queue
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
  const loss = pitLossLaps() * PIT_AVERSION;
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
// Arrêt obligatoire : à partir de 5 tours, au moins un passage aux stands (les bots changent aussi de type de pneu)
const TYRE_RULE_LAPS = 5;
const PIT_MISS_PENALTY = 30000;             // pénalité (ms) si l'arrêt obligatoire n'a pas été fait
function pitMandatory() { return OPT.tyres && !timeTrial && totalLaps >= TYRE_RULE_LAPS; }

// Usure calée sur la longueur de la course : un médium tient ~65 % de la course (un arrêt presque obligatoire),
// donc plus il y a de tours, moins les pneus s'usent à chaque tour (pas de pluie d'arrêts sur les longues courses)
const WEAR_RACE_SHARE = 0.65;
let wearScaleCache = { key: "", v: 1 };
function wearScale() {
  if (!track) return 1;
  const laps = Math.max(TYRE_RULE_LAPS, totalLaps || 0);
  const key = laps + ":" + track.length;
  if (wearScaleCache.key !== key) wearScaleCache = { key, v: 1 / (WEAR_RACE_SHARE * laps * WEAR_PER_PX * track.length) };
  return wearScaleCache.v;
}

// (Re)calcule la stratégie d'un bot. initial = au départ : choisit aussi le pneu de départ.
function planTyres(bot, initial) {
  const br = bot.brain;
  if (!br || !track) return;
  if (!OPT.tyres) { br.pitEndLap = Infinity; return; }
  if (br.wearBase === undefined) {
    br.wearBase = WEAR_PER_PX * wearScale() * track.length * (0.9 + 0.2 * Math.random());     // estimation avant mesure
    br.tyreBias = [0, 1, 2].map(() => (Math.random() - 0.5) * 0.025);           // préférences propres à chaque équipe (± 1,2 %)
    br.used = new Set();
  }
  const R = totalLaps - bot.lap;
  if (R <= 0) { br.pitEndLap = Infinity; return; }
  const rate = [0, 1, 2].map((c) => br.wearBase * COMPOUNDS[c].wear * WEAR_SAFETY);
  if (!initial) br.used.add(bot.comp);
  const rule = pitMandatory();
  const other = !rule || br.used.size > 1 ? -2 : initial ? -1 : [...br.used][0];
  const plan = bestTyrePlan(R, initial ? -1 : bot.comp, initial ? 0 : bot.wear, rate, br.tyreBias, other);
  if (initial) { bot.comp = plan.start; bot.tyreGrip = COMPOUNDS[bot.comp].grip; br.used.add(bot.comp); }
  const next = plan.stops[0];
  br.pitEndLap = next ? bot.lap + next.after : Infinity;     // rentrer aux stands à la fin de ce tour-là
  br.plan = plan.stops.map((s) => ({ lap: bot.lap + s.after, comp: s.comp }));
  bot.nextComp = next ? next.comp : bot.comp;
}

// Arrêt avancé par le garde-fou d'usure : le pneu le plus tendre qui tient les `laps` tours restants
// (sans dépasser TYRE_SAFE_WEAR), en changeant de type si la règle de l'arrêt obligatoire l'exige
function compToFinish(bot, laps) {
  const br = bot.brain;
  const mustChange = pitMandatory() && br.used && br.used.size < 2;
  const okC = (c) => !(mustChange && br.used.has(c));
  for (const c of [0, 1, 2]) if (okC(c) && br.wearBase * COMPOUNDS[c].wear * WEAR_SAFETY * laps <= TYRE_SAFE_WEAR) return c;
  return okC(2) ? 2 : 1;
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
  if (br.mode === "in") return;                              // ligne franchie dans les stands avant son emplacement : on garde le pneu prévu
  planTyres(bot, false);
}

/* ---------- Réglages du pilotage des bots (réglés en simulation, voiture seule et en peloton) ---------- */
const STEER_LEAD = 6;                 // le volant anticipe la courbure de la trajectoire de ~6 pas (temps de réponse volant + voiture)
const STEER_L0 = 30, STEER_L1 = 12;   // distance de rattrapage de la trajectoire (px) = L0 + L1 x vitesse : plus court = plus nerveux
const STEER_GRIP = 0.97;              // braquage max : 97 % de l'adhérence qui reste après gaz / frein (au-delà, la voiture glisse)
const BRAKE_CIRC = 0.95;              // freinage en appui : 95 % du cercle d'adhérence (marge pour garder la trajectoire)
const BRAKE_URGENT = 0.1;     // au-delà de 10 % trop vite par rapport au plan : freinage prioritaire
const THROTTLE_CIRC = 0.98;
// trafic : vitesse du décalage latéral (px par pas = R0 + R1 x vitesse, et part de l'écart rattrapée à chaque pas)
const DEV_RATE0 = 0.3, DEV_RATE1 = 0.15, DEV_GAIN = 0.15;
const OVERLAP = 20;  // écart latéral (px) en dessous duquel une voiture juste devant nous gêne (rayon de choc : 18)           // accélération en appui : 98 % du cercle d'adhérence

function latOf(c) {
  const i = c.ti;
  return (c.x - track.x[i]) * track.nx[i] + (c.y - track.y[i]) * track.ny[i];
}

/* ---------- Stands : voie de circulation + emplacements à côté ---------- */
const PIT_SWING = 54;        // longueur (px) pour passer de la voie de circulation à son emplacement (et inversement)
const PIT_YIELD_MAX = 300;   // attente max (pas) avant de quitter son emplacement quand la voie est occupée

// Emplacement pour cet arrêt : le sien s'il est libre, sinon le plus proche de libre. Ceux des joueurs leur sont
// réservés. Tout est pris : celui de la voiture la plus avancée (elle sera repartie quand on arrivera).
// from : abscisse minimale (emplacement raté : on en prend un plus loin ; -1 s'il n'y en a plus)
function pickBay(bot, from = -Infinity) {
  const br = bot.brain;
  if (br.homeBay === undefined) br.homeBay = bot.bay;
  const load = new Array(PIT_BAYS).fill(0);
  for (const c of cars) {
    if (c === bot || c.gone || c.finished) continue;
    const ds = track.sRel[c.ti] - track.bays[c.bay].sRel;                 // < 0 : elle n'est pas encore à son emplacement
    if (!c.brain) load[c.bay] += 1e6;
    else if (c.brain.mode === "in" || (c.brain.mode === "out" && ds < 40)) load[c.bay] += 1000 + Math.max(0, -ds);
  }
  let best = -1;
  for (let b = 0; b < PIT_BAYS; b++) {
    if (track.bays[b].sRel < from) continue;
    if (best < 0 || load[b] < load[best] || (load[b] === load[best] && Math.abs(b - br.homeBay) < Math.abs(best - br.homeBay))) best = b;
  }
  return best;
}

// Décalage latéral voulu dans la voie à l'abscisse rs : voie de circulation, sauf autour de son emplacement
function pitPathAt(bot, rs) {
  const d = rs - track.bays[bot.bay].sRel;
  const t = bot.brain.mode === "in" ? clamp((d + PIT_SWING + 4) / PIT_SWING, 0, 1) : clamp((PIT_SWING + 4 - d) / PIT_SWING, 0, 1);
  const inBox = bot.brain.mode === "out" && d < -20 ? 0 : t * t * (3 - 2 * t);
  return (TRACK_HALF_W + PIT_FAST + (PIT_BOX - PIT_FAST) * inBox) * PIT_SIDE;
}

// Dans la voie : vitesse max derrière la voiture qui est sur NOTRE chemin (celles arrêtées à côté ne gênent pas)
function pitTraffic(bot, rs) {
  let cap = Infinity;
  for (const c of cars) {
    if (c === bot || c.finished || c.gone || !track.pitIdx[c.ti]) continue;
    const ds = track.sRel[c.ti] - rs, cl = latOf(c);
    if (ds <= 0 || ds > 140 || cl * PIT_SIDE < TRACK_HALF_W + 4) continue;
    if (Math.abs(cl - pitPathAt(bot, track.sRel[c.ti])) > 19) continue;
    cap = Math.min(cap, Math.sqrt(c.velocity * c.velocity + 2 * 0.02 * Math.max(0, ds - CAR_LENGTH - 8)) - (ds < CAR_LENGTH + 8 ? 0.1 : 0));
  }
  return Math.max(0, cap);
}

// Pneus changés : une voiture arrive dans la voie de circulation -> on la laisse passer
function pitMustYield(bot, rs) {
  const fast = (TRACK_HALF_W + PIT_FAST) * PIT_SIDE;
  return cars.some((c) => {
    if (c === bot || c.finished || c.gone || !track.pitIdx[c.ti] || Math.abs(latOf(c) - fast) > 14) return false;
    const ds = track.sRel[c.ti] - rs;
    if (c.brain && c.brain.mode === "in" && track.bays[c.bay].sRel < rs) return false;   // elle s'arrête avant nous
    return ds > -80 && ds < 24 && (c.velocity > 0.25 || ds > -30);
  });
}

// Le "cerveau" : lit la situation et renvoie des commandes (gaz, frein, volant) comme le ferait un joueur
function botControls(bot) {
  const br = bot.brain, N = track.N;
  const i0 = bot.ti;
  const v = bot.velocity;
  const lat = latOf(bot);
  const rs = track.sRel[i0];

  // Stratégie : si les pneus sont usés, on rentre aux stands au prochain passage
  if (br.mode === "race") {
    // la stratégie dit de s'arrêter à la fin de ce tour (ou pneus à l'agonie) -> on entre dans la voie des stands
    // garde-fou : usure réelle depuis le dernier arrêt -> pneus morts avant le prochain passage = on rentre maintenant
    const ran = progress(bot) - (br.stint0 || 0);
    const perLap = ran > track.length * 0.5 ? bot.wear / ran * track.length : 0;     // usure réelle par tour de ce relais
    const worn = perLap > 0 && bot.wear + perLap > TYRE_SAFE_WEAR + 0.05 && bot.lap < totalLaps - 1;
    const lastLap = bot.lap >= totalLaps - 1 && !(pitMandatory() && !bot.pitStops);   // pas d'arrêt dans le dernier tour (sauf obligatoire)
    const due = !lastLap && (bot.lap + 1 >= br.pitEndLap || worn || (bot.wear > 0.95 && bot.lap < totalLaps - 1));
    if (OPT.tyres && !bot.finished && due && bot.pitStops < 4 && rs > PIT_S0 - 200 && rs < PIT_S0 - 110) {
      br.mode = "in"; br.yield = 0;
      bot.bay = pickBay(bot);
      if (worn && bot.lap + 1 < br.pitEndLap) {                               // arrêt avancé : pneu qui tient jusqu'au bout
        br.wearBase = Math.max(br.wearBase, perLap / COMPOUNDS[bot.comp].wear);  // l'estimation était trop optimiste
        bot.nextComp = compToFinish(bot, totalLaps - bot.lap - 1);
      }
    }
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
  const G = br.geom, lineAt = (i) => G.off[i];
  // largeur utilisable : la trajectoire peut mordre les vibreurs, mais un écart (trafic) garde une marge au bord
  const limAt = (i) => Math.max(Math.abs(G.off[i]), TRACK_HALF_W - 14);
  const lim = limAt(j);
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
  let lo = -lim, hi = lim, squeezeV = Infinity, overlapV = Infinity;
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
      if (ds > 0 && Math.abs(dl) < OVERLAP) overlapV = Math.min(overlapV, c.velocity - 0.06);   // on la chevauche : on ne lui rentre pas dedans
    } else if (ds > 0 && ds < frontGap && (Math.abs(dl) < SIDE || Math.abs(cl - br.lineOff) < SIDE)) {
      front = c; frontGap = ds; frontLat = cl;
    }
  }
  let vCap = Math.max(0.3, overlapV);
  if (front) {
    const vf = front.velocity;
    // freinage possible derrière elle (décélération modérée : marge pour sa propre manœuvre)
    vCap = Math.sqrt(vf * vf + 2 * 0.024 * Math.max(0, frontGap - CAR_LENGTH - 6));
    // dépassement : on se décale si on est plus rapide, assez près, et pas en plein virage
    const faster = v > vf + 0.05 || br.pace * (br.profile[j] || 1) > vf * 1.03;
    // vraie ligne droite devant (pas un virage rapide ni une zone de freinage) : sinon on reste derrière, sur la trajectoire
    let kMax = 0;
    for (let d = 0; d <= 60; d += 4) kMax = Math.max(kMax, Math.abs(G.k[(i0 + d) % N]));
    const braking = br.pace * br.profile[(i0 + 30) % N] < v * 0.97;
    if (faster && frontGap < 70 + 110 * br.aggr && kMax < 0.0015 && !braking) {
      // côté choisi une fois pour toutes pendant ce dépassement (sinon on zigzague derrière elle)
      if (br.passCar !== front) {
        let dir = frontLat - lat > 6 ? -1 : frontLat - lat < -6 ? 1 : br.passSide;
        if (Math.abs(frontLat + dir * (SIDE + 4)) > lim) dir = -dir;         // pas de place de ce côté
        br.passCar = front; br.passDir = dir;
      }
      const want = frontLat + br.passDir * (SIDE + 4);
      if (Math.abs(want) <= lim) ideal = want;
    } else br.passCar = null;
  } else br.passCar = null;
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
  const inLane = br.mode !== "race" && rs > PIT_S0 + 20 && rs < PIT_S1 - 140 && lat * PIT_SIDE > TRACK_HALF_W + 4;
  if (br.mode !== "race") {
    const bay = track.bays[bot.bay];
    off = off + ((TRACK_HALF_W + PIT_FAST) * PIT_SIDE - off) * clamp((rs - (PIT_S0 - 200)) / 220, 0, 1);   // on glisse vers la voie (dedans bien avant le muret)
    if (br.mode === "out" && rs > PIT_S1 - 140) off = 0;                       // on se réinsère en bout de voie
    vPit = Math.sqrt(PIT_LIMIT * PIT_LIMIT + 2 * 0.03 * Math.max(0, PIT_S0 + 20 - rs));
    if (rs > PIT_S0) vPit = Math.min(vPit, PIT_LIMIT * 0.92);
    if (br.mode === "in" && bay) {
      let ds = bay.sRel - rs;
      // près de l'emplacement : distance mesurée le long de l'emplacement lui-même (voie des stands dans une courbe,
      // ex. Bakou : l'abscisse de la ligne centrale ne correspond plus, le bot s'arrêtait 15 px trop tôt et attendait)
      if (Math.abs(ds) < 80) ds = -((bot.x - bay.x) * Math.cos(bay.angle) + (bot.y - bay.y) * Math.sin(bay.angle));
      // arrivé trop à côté (touché, poussé...) : on ne bloque pas la voie, on vise un emplacement plus loin
      const miss = Math.abs(lat - (TRACK_HALF_W + PIT_BOX) * PIT_SIDE);
      if (ds < 12 && miss > 11 && !bot.pitTimer) {
        const b = pickBay(bot, rs + PIT_SWING + 16);
        if (b >= 0) bot.bay = b; else br.mode = "out";                           // plus rien devant : on ressort, on reviendra
        ds = 1e3;
      }
      if (ds > -3) vPit = Math.min(vPit, Math.sqrt(2 * 0.012 * Math.max(0, ds - 6)) + 0.03);
      if (ds < 10 && ds > -14 && v < 0.3 && bot.pitMode) return { ai: { throttle: 0, brake: 1, steer: 0 } };   // arrêt au stand
    }
    if (inLane) {
      vCap = pitTraffic(bot, rs);
      const waiting = br.mode === "out" && v < 0.3 && Math.abs(rs - bay.sRel) < 16 && br.yield < PIT_YIELD_MAX && pitMustYield(bot, rs);
      if (waiting) br.yield++;
      if (waiting || (vCap < 0.05 && v < 0.12)) return { ai: { throttle: 0, brake: 0, steer: 0 } };   // à l'arrêt, on attend
    }
  }
  // écart voulu par rapport à SA trajectoire (trafic, départ, stands), appliqué tout le long de la trajectoire
  const devT = off - lineAt(j);
  if (br.mode === "race") {                                                  // déplacement latéral progressif (pas de coup de volant)
    const rate = DEV_RATE0 + DEV_RATE1 * v;
    br.dev = (br.dev || 0) + clamp((devT - (br.dev || 0)) * DEV_GAIN, -rate, rate);
  } else br.dev = (br.dev || 0) + (devT - (br.dev || 0)) * 0.12;
  if (br.mode === "race") br.dev = clamp(br.dev, -2 * TRACK_HALF_W, 2 * TRACK_HALF_W);
  br.lineOff = br.mode === "race" ? clamp(lineAt(i0) + br.dev, -limAt(i0), limAt(i0)) : lineAt(i0) + br.dev;
  if (br.mode === "race" && lo <= hi && (br.lineOff < lo || br.lineOff > hi)) {   // jamais vers une voiture à côté
    br.lineOff = clamp(br.lineOff, lo, hi); br.dev = br.lineOff - lineAt(i0);
  }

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

  // ---------- Volant ----------
  // On SUIT la trajectoire là où est la voiture : courbure de la trajectoire un peu en avance (temps de réponse
  // du volant et de la voiture) + correction de l'écart et du cap. Le virage passe AVANT les gaz : l'adhérence
  // sert d'abord à tenir la trajectoire, l'accélération / le freinage prennent ce qui reste (cercle d'adhérence).
  const dev = br.dev;
  const pathOff = br.mode === "race"
    ? (i) => clamp(G.off[i] + dev, -limAt(i), limAt(i))                   // toujours sur la piste
    : (i) => G.off[i] + dev;
  const kOf = (i) => G.k[i] / Math.max(0.4, 1 - G.k[i] * dev);              // trajectoire décalée parallèlement
  const surfG = bot.zone === 0 ? 1 : bot.zone === 1 ? SURFACES[1].grip : 0.5;
  const gr = (GRIP_BASE + DOWNFORCE * AIR_DENSITY * v * v) * surfG * (weather === "rain" ? WET_GRIP : 1) * bot.tyreGrip * br.perf * track.bank[i0];
  const eLat = inLane ? 0 : lat - pathOff(i0);                                           // + = on est à droite de la trajectoire
  const head = v > 0.4 ? Math.atan2(bot.vy, bot.vx) : bot.angle;
  const psi = wrapA(head - G.th[i0]);
  const ip = (i0 + Math.round((STEER_LEAD * v) / DS)) % N;
  const kff = kOf(ip);
  const Lc = STEER_L0 + STEER_L1 * v;
  const kfb = clamp(-2 * Math.sin(psi) / Lc - eLat / (Lc * Lc), -0.02, 0.02);
  let kappa = kff + kfb;
  const kGrip = gr / (v * v + 0.05);                                        // courbure max tenable à cette vitesse
  const over = Math.abs(kff) > kGrip * 0.97;                              // trajectoire intenable : on lève le pied
  kappa = clamp(kappa, -kGrip * 0.97, kGrip * 0.97);
  const lock = Math.max(0.012, bot.maxLock || 0.2);
  const yawFull = Math.max(0.004, v / WHEELBASE * Math.tan(lock));           // rotation à fond de volant
  let steer = Math.atan(WHEELBASE * kappa) / lock + 0.5 * (v * kappa - bot.yawRate) / yawFull;
  const slipA = v > 1 ? wrapA(Math.atan2(bot.vy, bot.vx) - bot.angle) : 0;
  const counter = Math.abs(slipA) > 0.2 && bot.skid > 0.4;
  if (counter) steer = steer * 0.5 + clamp(slipA * 3, -1, 1);                // l'arrière part : contre-braquage
  if (inLane) {                                                              // stands : on vise un point un peu devant, sur le chemin voulu
    const look = 14 + v * 8, m = (i0 + Math.round(look / DS)) % N, o = pitPathAt(bot, track.sRel[m]);
    const dx = track.x[m] + track.nx[m] * o - bot.x, dy = track.y[m] + track.ny[m] * o - bot.y;
    kappa = 2 * Math.sin(wrapA(Math.atan2(dy, dx) - bot.angle)) / Math.max(8, Math.hypot(dx, dy));
    steer = Math.atan(WHEELBASE * kappa) / lock;
    br.dev = lat - lineAt(i0); br.lineOff = lat;                             // reprise en douceur à la sortie
  }
  steer = clamp(steer, -1, 1);

  // ---------- Vitesse ----------
  // Vitesse max de son profil au point où l'on sera au prochain pas, x niveau x erreur éventuelle
  const fi = i0 + (v + 1) / DS, f0 = Math.floor(fi), fr = fi - f0;
  const pv = br.profile[f0 % N] * (1 - fr) + br.profile[(f0 + 1) % N] * fr;
  let vT = pv * br.pace * br.mistake * Math.sqrt(bot.tyreGrip);              // pneus usés = moins vite
  vT = Math.min(vT, vCap, vPit);
  if (br.mode === "race") vT *= 1 - Math.min(0.5, Math.max(0, Math.abs(psi) - 0.25) * 1.4);   // de travers : on lève le pied
  const lift = !inLane && v > 1.2 && (over || Math.abs(eLat) > 14);                    // on n'arrive pas à tenir la ligne : pas de gaz
  // appui latéral utilisé (le plus grand entre ce que la voiture fait et ce qu'on lui demande)
  const aLat = Math.min(gr, Math.max(Math.abs(v * bot.yawRate), v * v * Math.abs(kappa)));
  const resist = DRAG * AIR_DENSITY * v * v + ROLL;
  let need = vT - v + resist;                                              // poussée nette voulue sur ce pas
  let throttle = 0, brake = 0;
  if (need > 0) {
    if (lift) need = 0;
    const eng = ENGINE * br.perf * Math.max(0.05, 1 - v / TOP_SPEED);
    const roomT = Math.sqrt(Math.max(0, (THROTTLE_CIRC * gr) ** 2 - aLat * aLat));   // adhérence dispo pour accélérer
    throttle = clamp(Math.min(need, 0.85 * gr * 0.98, roomT) / eng, 0, 1);   // sans patiner ni élargir
  } else if (vT < v - 0.002) {
    // en ligne droite / léger appui : à fond (jusqu'à 1,08 x l'adhérence, il en reste 25 % pour tourner) ;
    // en appui : ce qui reste du cercle d'adhérence. Appui = trajectoire, volant demandé ou volant déjà braqué
    // (il ne revient pas instantanément : freiner fort avec du braquage = glisse)
    const iN = (i0 + Math.round(v / DS)) % N;
    const aLp = Math.min(gr, v * v * Math.max(Math.abs(kOf(iN)), Math.abs(kappa), Math.tan(Math.abs(bot.steer || 0)) / WHEELBASE));
    const maxB = aLp <= 0.25 * gr ? Math.min(BRAKE, 1.08 * gr) : Math.min(BRAKE, Math.max(Math.sqrt(Math.max(0, (BRAKE_CIRC * gr) ** 2 - aLp * aLp)), 0.2 * gr));
    // nettement trop vite pour la suite (virage qui se referme...) : le freinage passe avant le volant
    // (on élargit un peu mais on ne rate pas le virage)
    const excess = v / Math.max(0.3, vT) - 1;
    const urgent = clamp((excess - BRAKE_URGENT) * 6, 0, 1) * Math.min(BRAKE, 1.08 * gr);
    brake = clamp(Math.min(-need, Math.max(maxB, urgent)) / BRAKE, 0, 1);
  }
  if (throttle > 0 && bot.skid > 0.4) throttle *= 0.5;                         // on dose les gaz si ça patine
  // volant limité à ce que les pneus tiennent après gaz / frein : jamais au-delà de l'adhérence (pas de glisse)
  if (!counter && v > 0.8) {
    const F = throttle > 0 ? Math.min(throttle * ENGINE * br.perf * Math.max(0, 1 - v / TOP_SPEED), 0.85 * gr) : Math.min(brake * BRAKE, 1.1 * gr);
    const budget = Math.max(Math.sqrt(Math.max(0, gr * gr - Math.min(gr, F) ** 2)), 0.25 * gr);
    const capS = Math.atan(STEER_GRIP * WHEELBASE * budget / (v * v + 0.02)) / lock;
    steer = clamp(steer, -capS, capS);
  }
  if (gameTime < br.reaction) { throttle = 0; brake = 0; }                     // temps de réaction au départ
  else if (gameTime < br.reaction + 1600 && bot.lap === 0) throttle *= br.launch;   // envol plus ou moins réussi
  return { ai: { throttle, brake, steer } };
}
