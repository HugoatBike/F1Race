"use strict";
/* =========================================================
   Trajectoires optimisées des bots (à lancer avec Node, PAS dans le navigateur)

     node tools/optimize-lines.js            -> tous les circuits (en parallèle)
     node tools/optimize-lines.js monza spa  -> seulement ces circuits (les autres sont gardés)

   Pour chaque circuit, on part de la meilleure trajectoire calculée par le jeu (track.js : mélange
   « la plus courte » / « la moins courbée ») et on la déforme petit à petit (bosses en cloche à gauche
   ou à droite) en ne gardant que ce qui fait baisser le temps au tour calculé par physProfile
   (même physique que la voiture : adhérence, appui aéro, freins, moteur, traînée).
   Résultat : js/circuits/racing-lines.js (chargé par js/load.js, lu par buildRacingLine dans track.js).
   Si un circuit est modifié (longueur, largeur...), sa trajectoire enregistrée est ignorée par le jeu :
   relancer ce script pour la recalculer.
   ========================================================= */
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const { fork } = require("child_process");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "js", "circuits", "racing-lines.js");
const J = (f) => fs.readFileSync(path.join(ROOT, "js", f), "utf8");

// Charge le code du jeu nécessaire au calcul (config, circuits, utils, track) sans navigateur
function loadGame() {
  const list = J("load.js");                     // liste des scripts du jeu (dans l'ordre)
  let src = `
    var document = { querySelector: () => null, querySelectorAll: () => [] };
    var LANG = "en"; function L(en) { return en; }   // textes : anglais (js/i18n.js n'est pas chargé ici)
    let OPT = { drs: true, tyres: true };
    let weather = "day", circuit = null, theme = null, patterns = null, track = null;
    var RACING_LINES = {};                       // on part des trajectoires calculées par le jeu
  ` + J("config.js");
  for (const m of list.matchAll(/"circuits\/([^"]+)"/g)) if (m[1] !== "racing-lines.js") src += "\n" + J("circuits/" + m[1]);
  src += J("utils.js") + J("track.js");
  src += "\n;({ CIRCUITS, applyCircuit, buildTrack, racingLineBlend, racingLineGeom, physProfile, encodeRacingLine, decodeRacingLine, get track() { return track; }, get TRACK_HALF_W() { return TRACK_HALF_W; } })";
  return vm.runInNewContext(src, { console, Math, Float64Array, Float32Array, Uint8Array, Int16Array, Map, Set, JSON, Array, Object, Number, parseInt, isFinite, String, Buffer });
}

function optimize(G, id) {
  const t0 = Date.now();
  G.applyCircuit(G.CIRCUITS[id]);
  G.buildTrack();
  const track = G.track, N = track.N, LIM = track.lineLim;
  const P = { muL: 1, muB: 1 };
  const evalLine = (o) => { track.lineGeom = new Map(); return G.physProfile(G.racingLineGeom(o, 1), P).time; };
  // départ : le meilleur mélange calculé par le jeu
  let o = null, best = Infinity;
  for (const w of [0, 0.25, 0.5, 0.75, 1]) {
    const c = Float64Array.from(G.racingLineBlend(w)), t = evalLine(c);
    if (t < best) { best = t; o = c; }
  }
  const start = best;
  // [espacement des bosses, largeur (points), amplitude (px), passages]
  for (const [sp, sig, step, sweeps] of [[12, 10, 8, 3], [8, 6, 4, 2], [6, 5, 2, 1]]) {
    for (let sweep = 0; sweep < sweeps; sweep++) {
      for (let c = 0; c < N; c += sp) {
        for (const d of [step, -step]) {
          const t = Float64Array.from(o);
          for (let k = -3 * sig; k <= 3 * sig; k++) {
            const i = (c + k + N) % N;
            t[i] = Math.max(-LIM[i], Math.min(LIM[i], t[i] + d * Math.exp(-k * k / (2 * sig * sig))));
          }
          const tt = evalLine(t);
          if (tt < best - 1e-4) { best = tt; o = t; break; }
        }
      }
    }
  }
  const data = G.encodeRacingLine(o);
  const dec = G.decodeRacingLine(data, N, LIM);
  const final = evalLine(dec);
  return {
    id, entry: { n: N, hw: G.TRACK_HALF_W, len: Math.round(track.length), d: data },
    log: `${id.padEnd(12)} ${fmt(start)} -> ${fmt(final)}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`
  };
}
const fmt = (s) => Math.floor(s / 60) + ":" + (s % 60).toFixed(3).padStart(6, "0");

function writeOut(lines) {
  const ids = Object.keys(lines).sort();
  let s = `"use strict";\n/* Trajectoires optimisées des bots : GÉNÉRÉ par tools/optimize-lines.js (ne pas modifier à la main).\n` +
    `   n / hw / len : nombre de points, demi-largeur et longueur du circuit au moment du calcul (sinon ignorée)\n` +
    `   d : décalage latéral échantillonné (voir encodeRacingLine dans track.js) */\nconst RACING_LINES = {\n`;
  for (const id of ids) s += `  ${JSON.stringify(id)}: ${JSON.stringify(lines[id])},\n`;
  s += "};\n";
  fs.writeFileSync(OUT, s);
}
function readExisting() {
  if (!fs.existsSync(OUT)) return {};
  try { return vm.runInNewContext(fs.readFileSync(OUT, "utf8") + "\n;RACING_LINES"); } catch (e) { return {}; }
}

if (process.argv[2] === "--worker") {
  const G = loadGame();
  process.on("message", (id) => process.send(optimize(G, id)));
} else {
  const G = loadGame();
  const ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(G.CIRCUITS).filter((id) => G.CIRCUITS[id].discipline !== "drift");   // les bots de drift n'en ont pas besoin
  for (const id of ids) if (!G.CIRCUITS[id]) { console.error("Circuit inconnu : " + id); process.exit(1); }
  const lines = readExisting();
  const queue = ids.slice();
  let running = 0;
  const nWorkers = Math.max(1, Math.min(queue.length, os.cpus().length - 1));
  console.log(`${ids.length} circuit(s), ${nWorkers} calcul(s) en parallèle (temps au tour théorique : avant -> après)`);
  for (let w = 0; w < nWorkers; w++) {
    const child = fork(__filename, ["--worker"]);
    running++;
    const next = () => { if (queue.length) child.send(queue.shift()); else { child.kill(); if (--running === 0) { writeOut(lines); console.log("-> " + path.relative(ROOT, OUT)); } } };
    child.on("message", (r) => { lines[r.id] = r.entry; console.log(r.log); writeOut(lines); next(); });
    next();
  }
}
