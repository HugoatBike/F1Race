"use strict";

/* =========================================================
   Éléments du DOM et état global partagé par tous les fichiers
   ========================================================= */
const menu = document.querySelector("#menu");
const menuError = document.querySelector("#menuError");
const lapSelect = document.querySelector("#lapSelect");
const gameBox = document.querySelector("#game");
const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const results = document.querySelector("#results");
const pauseOverlay = document.querySelector("#pauseOverlay");
const raceTimeEl = document.querySelector("#raceTime");
const fpsEl = document.querySelector("#fps");
const weatherSelect = document.querySelector("#weatherSelect");
const toastsEl = document.querySelector("#toasts");
const boardEl = document.querySelector("#board");
const botSelect = document.querySelector("#botSelect");
const gridSelect = document.querySelector("#gridSelect");     // position de départ choisie (1 = pole position)
const gridRandom = document.querySelector("#gridRandom");     // ou position tirée au hasard
const diffSelect = document.querySelector("#diffSelect");
const tyreSelect = document.querySelector("#tyreSelect");
const recordInfo = document.querySelector("#recordInfo");
const padInfo = document.querySelector("#padInfo");
const circuitSelect = document.querySelector("#circuitSelect");
const circuitInfo = document.querySelector("#circuitInfo");
const assistSelect = document.querySelector("#assistSelect");   // aide au virage : 0 sans, 1 partielle, 2 complète

// Niveau d'aide au virage (appliqué aux pilotes humains au lancement de la course)
let assistLevel = 0;
// ownAssist : TON choix dans le menu · readAssist : le niveau qui s'applique (en ligne, l'hôte peut l'imposer : online.js)
function ownAssist() {
  const n = assistSelect ? parseInt(assistSelect.value, 10) : 0;
  return n === 1 || n === 2 ? n : 0;
}
function readAssist() { return ownAssist(); }

// Fonctionnalités activables depuis le menu (cases à cocher "opt_xxx")
const OPT = { sound: true, radio: true, fx: true, drs: true, tyres: true, penalties: true, collisions: true, minimap: true, board: true, gearbox: true, ghost: true, rumble: true };
function optionBoxes() {                 // les cases du menu telles quelles
  const o = { ...OPT };
  for (const k of Object.keys(OPT)) {
    const el = document.querySelector("#opt_" + k);
    if (el) o[k] = !!el.checked;
  }
  return o;
}
function readOptions() {
  Object.assign(OPT, optionBoxes());
  // drift : ni stands, ni DRS, ni pénalités de piste, ni fantôme
  if (disciplineOf(CIRCUITS[selectedCircuitId()]) === "drift") Object.assign(OPT, { tyres: false, drs: false, penalties: false, ghost: false });
}

// --- Partie en cours ---
let playerCount = 0;
let botEnabled = false;
let totalLaps = 3;

let keys = {};
let gameTime = 0;
let accumulator = 0;
let lastTs = 0;
let fps = 0;
let loopID = 0;
let stepCount = 0;
let frameDt = 0;
let frameCount = 0;

let started = false;
let paused = false;
let raceOver = false;
let raceOverAt = 0;
let lightsOn = 0;
let lightsVisible = false;
let weather = "day";          // day | rain | night
let lastLeader = 0;
let startTyre = 1;
let timeTrial = false;        // contre-la-montre (sans bots) : un fantôme rejoue ton meilleur tour
let records = {};
const ghost = { rec: [], play: null, dur: 0 };

// --- Voitures ---
let player1 = null;               // pilote humain 1
let player2 = null;               // pilote humain 2 (null en mode 1 joueur)
let cars = [];                    // TOUTES les voitures (humains + bots)
let humans = [];
let standings = [];               // classement en direct
const rankMemo = {};

// --- Rendu ---
let views = [];
const particles = [];
const skids = [];
const MAX_SKIDS = 2500;
let skidPos = 0;
const hudLeds = {};

// --- Circuit : "circuit" = données choisies (js/circuits/), "track" = géométrie calculée (buildTrack) ---
let circuit = null;
let theme = DEFAULT_THEME;      // couleurs du circuit actif (DEFAULT_THEME + circuit.theme)
let track = null;
