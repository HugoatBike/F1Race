"use strict";

/* =========================================================
   Voitures : création, physique (pas fixe STEP), stands, limites de piste,
   collisions, traces de pneus, particules, aspiration / DRS, boîte de vitesses
   ========================================================= */
const createPlayer = (x, y, angle, imgSrc) => ({
  x, y, angle,
  px: x, py: y, pa: angle,        // position précédente (interpolation)
  img: Object.assign(new Image(), { src: imgSrc }),
  lap: 0,
  sector: 0,
  lapStart: 0,
  sectorTimes: [0, 0, 0],
  bestSectors: [Infinity, Infinity, Infinity],
  bestLap: null,
  lastLap: null,
  velocity: 0,
  vx: 0, vy: 0,
  steer: 0,
  yawRate: 0,
  skid: 0,
  lastSkid: null,
  totalTime: 0,
  finished: false,
  ti: 0,                          // index du point de piste le plus proche
  idx: 0,                         // (bot) progression sur la ligne
  zoom: 1,
  leadX: 0, leadY: 0,
  gear: 1, rpm: 0.3, thr: 0, brk: 0,   // boîte de vitesses et pédales (son + HUD)
  draft: 0, drs: false, drsAvail: false, // aspiration et DRS
  zone: 0, shake: 0,                   // surface sous la voiture, tremblement de l'écran
  human: true, name: "", color: "#fff", hudId: null, sprite: null, brain: null, rank: 1,
  comp: 1, nextComp: 1, wear: 0, tyreGrip: 1,            // pneus
  pitMode: false, pitTimer: 0, pitStops: 0, bay: 0, inPit: false, warnedWear: false,   // stands
  penalty: 0, warns: 0, lastWarn: 0, wasOff: false       // limites de piste
});

/* =========================================================
   Physique (appelée à pas fixe : STEP)
   ========================================================= */
function updatePlayer(player, controls, padIndex) {
  if (DRIFT) return updateDriftCar(player, controls, padIndex);   // voiture de drift (js/drift.js)
  const c = player.finished ? {} : controls;
  const input = player.finished ? { throttle: 0, brake: 0, steer: 0, analog: false } : readInput(c, padIndex);
  const throttle = input.throttle > 0.03 ? input.throttle : 0;
  const brakeKey = input.brake > 0.03 ? input.brake : 0;
  const steerIn = input.steer;
  player.thr = throttle;
  player.brk = brakeKey;

  const cos = Math.cos(player.angle);
  const sin = Math.sin(player.angle);
  let vF = player.vx * cos + player.vy * sin;     // vitesse vers l'avant
  let vL = -player.vx * sin + player.vy * cos;    // vitesse latérale (glissement)
  const speed = Math.hypot(player.vx, player.vy);

  const here = locate(player.x, player.y, player.ti);          // ti : reste sur sa branche (circuit qui se croise)
  const surf = SURFACES[here.zone];
  if (here.i >= 0) player.ti = here.i;
  player.zone = here.zone;
  player.inPit = here.pit;
  // entrée / sortie de la voie des stands (le limiteur ne s'active que si on y entre vraiment)
  const rsHere = track.sRel[here.i >= 0 ? here.i : player.ti];
  const lat0 = here.i >= 0 ? here.d * PIT_SIDE : 0;            // côté du muret des stands avant le déplacement
  if (!player.pitMode) {
    if (here.pit && here.dist > TRACK_HALF_W + 8 && rsHere >= PIT_S0 && rsHere <= PIT_S0 + PIT_GATE + 40) player.pitMode = true;
  } else if (!here.pit || rsHere > PIT_S1) {
    player.pitMode = false;
  }

  const wet = weather === "rain" ? (here.zone <= 1 ? WET_GRIP : 0.85) : 1;
  const perf = (player.brain && player.brain.perf) || 1;           // bonus des bots de très haut niveau (1 = aucun)
  const bank = track.bank ? track.bank[here.i >= 0 ? here.i : player.ti] : 1;   // virage relevé (ex. la Monumental du Madring)
  const cp = player.carPerf;                                     // carrière : voiture de l'équipe (1 = voiture de base)
  const grip = (GRIP_BASE * (cp ? cp.chassis : 1) + DOWNFORCE * (cp ? cp.aero : 1) * AIR_DENSITY * speed * speed) * surf.grip * wet * player.tyreGrip * perf * bank;

  // ---------- Direction : le braquage max dépend de l'adhérence disponible ----------
  const maxLock = Math.min(0.5, Math.atan(1.25 * WHEELBASE * grip / (speed * speed + 0.3)));
  player.steer += (steerIn * maxLock - player.steer) * (input.analog ? 0.35 : steerIn ? 0.12 : 0.3);
  player.steer = Math.max(-maxLock, Math.min(maxLock, player.steer));
  player.maxLock = maxLock;                                   // (les bots s'en servent pour doser le volant)
  let yaw = (vF / WHEELBASE) * Math.tan(player.steer);

  // ---------- Force longitudinale voulue ----------
  let wanted;
  if (player.finished) {
    wanted = -Math.sign(vF) * Math.min(Math.abs(vF), BRAKE * 0.5);
  } else if (throttle) {
    wanted = vF < 0 ? BRAKE * throttle : ENGINE * perf * (cp ? cp.engine : 1) * throttle * Math.max(0, 1 - vF / TOP_SPEED);
  } else if (brakeKey) {
    wanted = vF > 0.05 ? -BRAKE * brakeKey : -REVERSE_ENGINE * brakeKey * Math.max(0, 1 + vF / REVERSE_TOP);
  } else {
    wanted = -Math.sign(vF) * Math.min(Math.abs(vF), ENGINE_BRAKE);
  }

  // ---------- Traction (propulsion) ----------
  const A = player.human && !player.finished ? ASSISTS[assistLevel] : null;   // aide au virage (humains)
  const driving = wanted > 0 && vF >= 0;
  const cap = driving ? grip * 0.85 : grip * 1.1;
  if (A) {   // antipatinage / ABS : la poussée reste un peu SOUS la limite (jamais de patinage ni de blocage)
    if (driving) {
      wanted = Math.min(wanted, cap * A.tc);
      // contrôle de stabilité : en appui dans un virage, les gaz sont en partie coupés (sortie de virage plus lente)
      const latUse = Math.min(1, Math.abs(vF * yaw) / grip);
      wanted *= 1 - A.esc * Math.max(0, Math.min(1, (latUse - 0.4) / 0.6));
    }
    else if (wanted < 0 && vF > 0.05) wanted = Math.max(wanted, -cap * A.abs);
  }
  const applied = Math.max(-cap, Math.min(cap, wanted));
  const wheelspin = driving ? Math.max(0, wanted / cap - 1) : 0;
  const lockup = !driving && wanted < 0 && vF > 0.05 ? Math.max(0, -wanted / cap - 1) : 0;

  // ---------- Cercle d'adhérence ----------
  const used = Math.min(grip, Math.abs(applied));
  let budget = Math.max(Math.sqrt(grip * grip - used * used), grip * 0.25);
  budget *= 1 - Math.min(0.4, (wheelspin + lockup) * 0.3);

  if (A) {
    // Limiteur de braquage : on ne tourne pas plus que ce que les pneus tiennent (avec une marge A.lat)
    const lock = Math.atan(A.lat * WHEELBASE * budget / (vF * vF + 0.3));
    if (Math.abs(player.steer) > lock) {
      player.steer = Math.sign(player.steer) * lock;
      yaw = (vF / WHEELBASE) * Math.tan(player.steer);
    }
    // Anti-glisse : au-delà de la dérive tolérée, la voiture est redressée mais perd de la vitesse
    const limL = Math.tan(SLIP_PEAK * A.slide) * Math.max(Math.abs(vF), 0.8);
    const excess = Math.abs(vL) - limL;
    if (excess > 0) {
      vL = Math.sign(vL) * limL;
      vF -= Math.sign(vF) * Math.min(Math.abs(vF), excess * ASSIST_SCRUB);
    }
  }

  // ---------- Force latérale : courbe de pneu (pic puis glissement) ----------
  const slip = Math.atan2(vL, Math.max(Math.abs(vF), 0.8));
  const x = Math.abs(slip) / SLIP_PEAK;
  const frac = x <= 1 ? x : x < 2 ? 1 - (1 - SLIDE_RATIO) * (x - 1) : SLIDE_RATIO;
  let latForce = -Math.sign(vL) * budget * frac;
  if (Math.abs(latForce) > Math.abs(vL)) latForce = -vL;
  const sliding = x > 1;

  // Survirage : l'arrière qui glisse fait tourner la voiture encore plus
  if (sliding) yaw += -vL * (throttle ? 0.008 : 0.003) * (A ? A.over : 1);

  // ---------- Application ----------
  const aero = (1 - 0.4 * player.draft) * (player.drs ? DRS_DRAG : 1);   // aspiration + aileron ouvert
  vF += applied - DRAG * AIR_DENSITY * aero * vF * Math.abs(vF) - Math.sign(vF) * Math.min(Math.abs(vF), ROLL);
  vL += latForce;
  vF *= surf.drag;
  vL *= surf.drag;

  player.vx = vF * cos - vL * sin;
  player.vy = vF * sin + vL * cos;

  // limiteur de vitesse de la voie des stands (freinage progressif)
  if (player.pitMode) {
    const sp = Math.hypot(player.vx, player.vy);
    if (sp > PIT_LIMIT) {
      const k = (sp - Math.min(sp - PIT_LIMIT, 0.04)) / sp;
      player.vx *= k; player.vy *= k;
    }
  }

  player.yawRate += (yaw - player.yawRate) * 0.4;
  player.angle += player.yawRate;

  // ---------- Déplacement ----------
  let nx = player.x + player.vx;
  let ny = player.y + player.vy;

  // ---------- Mur : on ne traverse pas, on rebondit ----------
  const thereI = locate(nx, ny, player.ti).i;
  [nx, ny] = wallBounce(player, nx, ny, padIndex);

  // ---------- Muret des stands : on n'entre / ne sort de la voie qu'à l'entrée et à la sortie ----------
  if (OPT.tyres && thereI >= 0 && track.pitIdx[thereI]) {
    const w = locate(nx, ny, player.ti);
    if (w.i >= 0 && pitWallAt(track.sRel[w.i])) {
      const WALL = TRACK_HALF_W + 3, R = 7;
      const fromLane = lat0 > WALL;
      const lp = w.d * PIT_SIDE;
      const excess = fromLane ? (WALL + R) - lp : lp - (WALL - R);
      if (excess > 0) {
        const sg = fromLane ? -PIT_SIDE : PIT_SIDE;              // normale dirigée vers le muret
        const wx = track.nx[w.i] * sg, wy = track.ny[w.i] * sg;
        const vn = player.vx * wx + player.vy * wy;
        if (vn > 0) {
          player.vx -= 1.2 * vn * wx;
          player.vy -= 1.2 * vn * wy;
          player.vx *= 0.85; player.vy *= 0.85;
          player.yawRate *= 0.5;
          if (vn > 0.4) {
            rumble(padIndex, Math.min(1, vn / 3), 0.6, 150);
            player.shake = Math.max(player.shake, Math.min(10, vn * 5));
            if (player.human) Sound.impact(Math.min(1, vn / 3), "wall", 0);
          }
        }
        nx -= wx * excess;
        ny -= wy * excess;
      }
    }
  }

  player.x = nx;
  player.y = ny;
  player.velocity = Math.hypot(player.vx, player.vy);
  pitLogic(player);

  // ---------- Intensité de patinage (traces, fumée, HUD) ----------
  const slideSkid = sliding && speed > 0.6 ? Math.min(1, 0.3 + (x - 1) * 0.7) : 0;
  player.skid = Math.max(slideSkid, Math.min(1, wheelspin * 0.7), Math.min(1, lockup * 0.8));

  // ---------- Usure des pneus : plus on glisse et on attaque, plus ils s'usent ----------
  const cmp = COMPOUNDS[player.comp];
  if (OPT.tyres && !player.pitTimer) {
    const latG = Math.abs(player.yawRate * vF);
    player.wear = Math.min(1, player.wear + cmp.wear * wearScale() * (WEAR_BASE * (0.3 + speed / TOP_REF) + WEAR_SLIP * player.skid + WEAR_LAT * Math.min(2, latG / 0.03)));
  }
  player.tyreGrip = OPT.tyres ? cmp.grip * (1 - 0.28 * player.wear * player.wear) : 1;   // l'adhérence s'effondre vers la fin
  if (player.human) padHaptics(player, padIndex);                    // vibrations de la manette (input.js)
  if (here.zone >= 1 && here.zone <= 3 && speed > 1.5) player.shake = Math.max(player.shake, here.zone === 1 ? 0.9 : 1.4);
}

// Mur extérieur : renvoie la position corrigée [x, y] (la voiture rebondit, elle ne traverse pas)
function wallBounce(player, nx, ny, padIndex) {
  const there = locate(nx, ny, player.ti);
  if (there.i >= 0 && there.zone === 4) {
    const i = there.i;
    const sg = there.d >= 0 ? 1 : -1;
    const wx = track.nx[i] * sg, wy = track.ny[i] * sg;           // normale vers l'extérieur
    // côté stands, le mur est derrière la voie (elle peut être plus large que le dégagement)
    const lane = OPT.tyres && track.pitIdx[i] && sg === PIT_SIDE ? TRACK_HALF_W + track.pitW[i] : 0;
    const wallPos = Math.max(track.e3[i] - 5, lane);
    const vn = player.vx * wx + player.vy * wy;
    if (vn > 0) {
      if (DRIFT && vn > 0.12) loseDrift(player, L("Wall", "Mur"));     // drift : le combo en cours est perdu
      player.vx -= 1.2 * vn * wx;                                  // rebond amorti
      player.vy -= 1.2 * vn * wy;
      player.vx *= 0.85; player.vy *= 0.85;                        // frottement
      player.yawRate *= 0.5;
      if (vn > 0.4) {
        rumble(padIndex, Math.min(1, vn / 3), 0.6, 150);
        player.shake = Math.max(player.shake, Math.min(10, vn * 5));
        if (player.human || (player1 && Math.hypot(player.x - player1.x, player.y - player1.y) < 600)) {
          const far = player.human ? 1 : Math.max(0.3, 1 - Math.hypot(player.x - player1.x, player.y - player1.y) / 600);
          Sound.impact(Math.min(1, vn / 3) * far, "wall", player.human ? 0 : (player.x - player1.x) / 500);
        }
        if (vn > 1.5 && player.human && (!player.lastHit || gameTime - player.lastHit > 3000)) { player.lastHit = gameTime; toast(L("Wall contact!", "Contact avec le mur !"), "warn"); }
        for (let k = 0; OPT.fx && k < 8 && particles.length < 300; k++) {
          particles.push({ x: nx, y: ny, vx: -wx * Math.random() * 1.5 + (Math.random() - 0.5) * 1.5, vy: -wy * Math.random() * 1.5 + (Math.random() - 0.5) * 1.5, life: 1, size: 1.5, spark: true });
        }
      }
    }
    nx = track.x[i] + wx * (wallPos - 0.5);
    ny = track.y[i] + wy * (wallPos - 0.5);
  }
  return [nx, ny];
}

/* ---------- Stands ---------- */
// Arrêt aux stands : on s'immobilise dans son emplacement et les mécaniciens changent les pneus
function pitLogic(p) {
  if (!p.pitMode || p.finished) { p.pitTimer = 0; p.pitServed = false; return; }
  const bay = track.bays[p.bay];
  if (!bay) return;
  const dx = p.x - bay.x, dy = p.y - bay.y;
  const along = dx * Math.cos(bay.angle) + dy * Math.sin(bay.angle);
  const lateral = -dx * Math.sin(bay.angle) + dy * Math.cos(bay.angle);
  if (p.pitServed) {                                  // arrêt déjà fait : on repart, on ne se refait pas servir
    if (Math.abs(along) > 20) p.pitServed = false;
    return;
  }
  if (Math.abs(along) < 14 && Math.abs(lateral) < 12 && Math.hypot(p.vx, p.vy) < 0.35) {
    p.pitTimer += STEP * 1000;
    p.vx *= 0.7; p.vy *= 0.7;
    if (p.pitTimer >= PIT_TIME) changeTyres(p);
  } else {
    p.pitTimer = 0;
  }
}

function changeTyres(p) {
  p.comp = p.nextComp;
  p.wear = 0;
  p.tyreGrip = COMPOUNDS[p.comp].grip;
  p.warnedWear = false;
  p.pitStops++;
  p.pitTimer = 0;
  p.pitDone = true;
  p.pitServed = true;
  if (p.human) {
    toast(`${p.name} · ${L("New tyres:", "Pneus changés :")} ${COMPOUNDS[p.comp].name}`, "good", 2600);
    Sound.pitTone();
  } else if (p.brain) {
    p.brain.lapWear0 = undefined;                    // tour avec arrêt : pas de mesure d'usure
    p.brain.stint0 = progress(p);                    // début du relais (garde-fou d'usure, ai.js)
    planTyres(p, false);                             // nouveaux pneus : on revoit la suite de la stratégie
  }
  for (let k = 0; k < 10 && particles.length < 380; k++) {
    particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 2.5, vy: (Math.random() - 0.5) * 2.5, life: 1, size: 1.5, spark: true });
  }
}

// Limites de piste : sortir sur l'herbe/le gravier à pleine vitesse = avertissement, 3 avertissements = +5 s
function trackLimits(p) {
  if (!OPT.penalties) return;
  const off = p.zone >= 2;
  if (off && !p.wasOff && started && gameTime > 6000 && !p.finished && !p.pitMode && p.velocity > 1.2 && gameTime - p.lastWarn > PEN_WARN_COOLDOWN) {
    p.lastWarn = gameTime;
    p.warns++;
    if (p.warns % 3 === 0) {
      p.penalty += 5000;
      if (p.human) toast(`${p.name} · ${L("+5 s penalty (track limits)", "Pénalité +5 s (limites de piste)")}`, "warn", 3200);
    } else if (p.human) {
      toast(`${p.name} · ${L("Track limits: warning", "Limites de piste : avertissement")} ${p.warns % 3}/3`, "warn", 2200);
    }
  }
  p.wasOff = off;
}

/* ---------- Collisions entre voitures ---------- */
function carCollisions() {
  if (!OPT.collisions) return;
  for (let a = 0; a < cars.length; a++) {
    for (let b = a + 1; b < cars.length; b++) {
      const A = cars[a], B = cars[b];
      if (A.finished || B.finished) continue;                   // arrivée franchie : plus de collision
      if (trackGap(A.ti, B.ti) > 120) continue;                 // l'une sur le pont, l'autre dessous (Suzuka)
      const dx = B.x - A.x, dy = B.y - A.y;
      if (Math.abs(dx) > 20 || Math.abs(dy) > 20) continue;
      const dist = Math.hypot(dx, dy);
      const minDist = 18;
      if (!(dist > 0 && dist < minDist)) continue;
      const ux = dx / dist, uy = dy / dist;
      const push = (minDist - dist) / 2;
      A.x -= ux * push; A.y -= uy * push;
      B.x += ux * push; B.y += uy * push;
      const vn = (B.vx - A.vx) * ux + (B.vy - A.vy) * uy;       // vitesse de rapprochement
      if (vn < 0) {
        const j = -(1 + 0.2) * vn / 2;                           // choc presque mou
        A.vx -= j * ux; A.vy -= j * uy;
        B.vx += j * ux; B.vy += j * uy;
        const sev = -vn;
        A.yawRate += (Math.random() - 0.5) * 0.02 * Math.min(1, sev);
        B.yawRate += (Math.random() - 0.5) * 0.02 * Math.min(1, sev);
        if (sev > 0.25 && gameTime - (A.lastBump || 0) > 400) {
          A.lastBump = B.lastBump = gameTime;
          for (const q of [A, B]) {
            if (q.human) { q.shake = Math.max(q.shake, Math.min(6, sev * 5)); rumble(padOf(q), Math.min(1, sev * 0.8), 0.5, 140); }
            if (q.human && sev > 0.6 && (!q.lastToast || gameTime - q.lastToast > 3000)) { q.lastToast = gameTime; toast(L("Contact!", "Contact !"), "warn", 1500); }
          }
          if (player1 && Math.hypot(A.x - player1.x, A.y - player1.y) < 600) {
            const near = A.human || B.human ? 1 : Math.max(0.3, 1 - Math.hypot(A.x - player1.x, A.y - player1.y) / 600);
            Sound.impact(Math.min(0.8, sev / 2) * near, "car", A.human || B.human ? 0 : (A.x - player1.x) / 500);
          }
          for (let k = 0; k < 5 && particles.length < 380; k++) {
            particles.push({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, life: 1, size: 1.5, spark: true });
          }
        }
      }
    }
  }
}

/* ---------- Traces de pneus + fumée ---------- */
function emitSkid(p) {
  if (p.skid > 0.25) {
    const cos = Math.cos(p.angle), sin = Math.sin(p.angle);
    const rx = p.x - cos * 7, ry = p.y - sin * 7;
    const pts = [[rx - sin * 4, ry + cos * 4], [rx + sin * 4, ry - cos * 4]];
    if (p.lastSkid) {
      for (let i = 0; i < 2; i++) {
        const seg = [p.lastSkid[i][0], p.lastSkid[i][1], pts[i][0], pts[i][1]];
        if (skids.length < MAX_SKIDS) skids.push(seg);
        else { skids[skidPos] = seg; skidPos = (skidPos + 1) % MAX_SKIDS; }
      }
    }
    p.lastSkid = pts;
    if (OPT.fx && p.skid > 0.5 && particles.length < 300 && stepCount % 2 === 0) {
      particles.push({ x: rx, y: ry, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, life: 1, size: 3 + Math.random() * 3 });
    }
  } else {
    p.lastSkid = null;
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const q = particles[i];
    q.x += q.vx; q.y += q.vy;
    if (q.spark) q.life -= 0.06; else { q.size += 0.15; q.life -= q.decay || 0.03; }
    if (q.life <= 0) particles.splice(i, 1);
  }
}

// Poussière / gravillons hors piste, gerbes d'eau sous la pluie
function emitEffects(p) {
  if (!OPT.fx || stepCount % 2 !== 0 || particles.length > 380) return;
  const cos = Math.cos(p.angle), sin = Math.sin(p.angle);
  const rx = p.x - cos * 9, ry = p.y - sin * 9;
  if (p.velocity > 0.8 && (p.zone === 2 || p.zone === 3)) {
    for (let k = 0; k < 2; k++) {
      particles.push({
        x: rx + (Math.random() - 0.5) * 8, y: ry + (Math.random() - 0.5) * 8,
        vx: -p.vx * 0.2 + (Math.random() - 0.5) * 1.2, vy: -p.vy * 0.2 + (Math.random() - 0.5) * 1.2,
        life: 1, size: 2 + Math.random() * (p.zone === 2 ? 2 : 4),
        color: p.zone === 2 ? theme.dustGravel : theme.dustGround, a: 0.55
      });
    }
  }
  if (weather === "rain" && p.velocity > 1.8 && p.zone <= 1) {
    particles.push({
      x: rx + (Math.random() - 0.5) * 10, y: ry + (Math.random() - 0.5) * 10,
      vx: -p.vx * 0.1 + (Math.random() - 0.5) * 0.6, vy: -p.vy * 0.1 + (Math.random() - 0.5) * 0.6,
      life: 0.9, size: 4 + Math.random() * 4, color: "225,235,248", a: 0.22
    });
  }
}

/* ---------- Aspiration, DRS, boîte de vitesses ---------- */
function inDrsZone(i) {
  for (const z of track.drsZones) if (i >= z[0] && i <= z[1]) return true;
  return false;
}

// Aspiration (derrière une autre voiture) et DRS (dans les zones, à moins de ~90 m derrière la voiture de devant)
function updateAero(p) {
  if (!OPT.drs) { p.draft = 0; p.drs = false; p.drsAvail = false; return; }
  const cos = Math.cos(p.angle), sin = Math.sin(p.angle);
  const mp = progress(p);
  let draftT = 0, gapMin = Infinity;
  for (const o of cars) {
    if (o === p || o.finished) continue;
    const dx = o.x - p.x, dy = o.y - p.y;
    if (Math.abs(dx) < 200 && Math.abs(dy) < 200 && trackGap(o.ti, p.ti) < 120) {   // (pas d'aspiration à travers un pont)
      const df = dx * cos + dy * sin, dl = -dx * sin + dy * cos;
      if (df > 12 && df < 140 && Math.abs(dl) < 24) draftT = Math.max(draftT, 1 - df / 140);
    }
    const gap = progress(o) - mp;
    if (gap > 0 && gap < gapMin) gapMin = gap;
  }
  p.draft += (draftT - p.draft) * 0.08;
  const avail = !p.finished && inDrsZone(p.ti) && gapMin < 320 && (p.lap > 0 || p.sector > 0);
  if (avail && !p.drsAvail && p.human) toast(L("DRS available", "DRS disponible"), "good", 1800);
  p.drsAvail = avail;
  p.drs = avail && p.brk < 0.1 && (p.thr > 0.8 || (p.drs && p.thr > 0.3));
}

// Rapport engagé et régime moteur (pour le HUD et le son)
function updateGear(p) {
  const fwd = p.vx * Math.cos(p.angle) + p.vy * Math.sin(p.angle);
  if (fwd < -0.05) { p.gear = 0; p.rpm += (0.35 + Math.min(0.4, p.velocity * 0.3) - p.rpm) * 0.3; return; }
  const n = DRIFT ? 5 : GEARS, top = DRIFT ? 3.6 : TOP_REF * 1.05, step = top / n;
  const g = Math.min(n, Math.floor(p.velocity / step) + 1);
  const frac = Math.min(1, Math.max(0, (p.velocity - (g - 1) * step) / step));
  let target = Math.min(1, (0.42 + 0.58 * frac) * (0.85 + 0.15 * p.thr));
  if (DRIFT && p.skid > 0.3) target = Math.max(target, 0.6 + 0.35 * p.thr * p.skid);   // les roues patinent : le moteur hurle
  p.gear = g;
  p.rpm += (target - p.rpm) * 0.35;
}
