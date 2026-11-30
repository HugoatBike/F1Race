"use strict";

/* =========================================================
   Petits outils sans dépendance
   ========================================================= */
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Temps en ms -> "m:ss.mmm"
function fmt(ms) {
  if (ms === null || ms === undefined || !isFinite(ms)) return "---";
  const total = Math.max(0, ms);
  const m = Math.floor(total / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const t = Math.floor(total % 1000);
  return `${m}:${String(s).padStart(2, "0")}.${String(t).padStart(3, "0")}`;
}

// Générateur pseudo-aléatoire à graine (identique sur tous les PC)
function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Moyenne glissante sur une boucle fermée
function smoothLoop(arr, w) {
  const N = arr.length, out = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    let sum = 0;
    for (let j = -w; j <= w; j++) sum += arr[(i + j + N) % N];
    out[i] = sum / (2 * w + 1);
  }
  return out;
}

// Stockage local (localStorage / sessionStorage peuvent être indisponibles)
function storeGet(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}
function storeSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* stockage indisponible : on ignore */ }
}

// Clé de record : un record par circuit ET par ambiance (ex. "silverstone:rain")
function recordKey(weatherId, circuitId) {
  return (circuitId || (circuit && circuit.id) || DEFAULT_CIRCUIT) + ":" + weatherId;
}
