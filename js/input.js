"use strict";

/* =========================================================
   Entrées : clavier, manette (API Gamepad), pause
   Stick gauche ou croix = direction, R2 / X = accélérer, L2 / Carré = freiner, Options = pause
   ========================================================= */
window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if (!e.repeat && (e.code === "Escape" || e.code === "KeyP")) togglePause();
  if (!e.repeat && player1) {
    const m1 = { Digit1: 0, Digit2: 1, Digit3: 2 }, m2 = { Digit8: 0, Digit9: 1, Digit0: 2 };
    if (e.code in m1) setNextComp(player1, m1[e.code]);
    if (player2 && e.code in m2) setNextComp(player2, m2[e.code]);
  }
  if (!e.repeat && e.code === "KeyM" && Sound.allowed) { Sound.muted = !Sound.muted; toast(Sound.muted ? "Son coupé" : "Son activé", "info", 1500); }
  keys[e.code.toLowerCase()] = true;
});
window.addEventListener("keyup", (e) => {
  keys[e.code.toLowerCase()] = false;
});
window.addEventListener("blur", () => {
  keys = {};
  if (started && !raceOver && !paused) togglePause();
});

/* ---------- Manette ---------- */
const PAD_DEADZONE = 0.12;
let padPausePrev = false;

function getPads() {
  if (typeof navigator === "undefined" || !navigator.getGamepads) return [];
  return Array.from(navigator.getGamepads()).filter((p) => p && p.connected);
}
function getPad(i) { return i === undefined ? null : getPads()[i] || null; }

function updatePadInfo() {
  if (!padInfo) return;
  const pads = getPads();
  padInfo.textContent = pads.length
    ? `🎮 Manette détectée : ${pads[0].id.split("(")[0].trim()}`
    : "🎮 Manette : appuie sur un bouton pour la détecter";
}
window.addEventListener("gamepadconnected", updatePadInfo);
window.addEventListener("gamepaddisconnected", updatePadInfo);
updatePadInfo();

function rumble(padIndex, strong, weak, ms) {
  const pad = getPad(padIndex);
  const act = pad && pad.vibrationActuator;
  if (act && act.playEffect) {
    act.playEffect("dual-rumble", { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => { });
  }
}

// Fusionne clavier et manette : gaz / frein de 0 à 1, direction de -1 à 1
function readInput(c, padIndex) {
  if (c.ai) return { throttle: c.ai.throttle, brake: c.ai.brake, steer: c.ai.steer, analog: true };   // pilote IA
  let throttle = c.forward && keys[c.forward] ? 1 : 0;
  let brake = c.backward && keys[c.backward] ? 1 : 0;
  let steer = (c.right && keys[c.right] ? 1 : 0) - (c.left && keys[c.left] ? 1 : 0);
  let analog = false;
  const pad = getPad(padIndex);
  if (pad) {
    const dz = (v) => (Math.abs(v) < PAD_DEADZONE ? 0 : (v - Math.sign(v) * PAD_DEADZONE) / (1 - PAD_DEADZONE));
    const ax = dz(pad.axes[0] || 0);
    const dpad = (pad.buttons[15] && pad.buttons[15].pressed ? 1 : 0) - (pad.buttons[14] && pad.buttons[14].pressed ? 1 : 0);
    if (ax) { steer = ax; analog = true; } else if (dpad) steer = dpad;
    const val = (i) => (pad.buttons[i] ? pad.buttons[i].value : 0);
    throttle = Math.max(throttle, val(7), val(0));
    brake = Math.max(brake, val(6), val(2));
  }
  return { throttle, brake, steer, analog };
}

function pollPadPause() {
  const pad = getPads()[0];
  const pressed = !!(pad && pad.buttons[9] && pad.buttons[9].pressed);
  if (pressed && !padPausePrev) togglePause();
  padPausePrev = pressed;
}

// Manette : L1 / R1 changent le prochain train de pneus
const padTyrePrev = {};
function pollPadTyres() {
  getPads().forEach((pad, idx) => {
    const h = humans[idx];
    if (!h) return;
    for (const [b, dir] of [[4, -1], [5, 1]]) {
      const down = !!(pad.buttons[b] && pad.buttons[b].pressed), key = idx + ":" + b;
      if (down && !padTyrePrev[key]) setNextComp(h, (h.nextComp + dir + 3) % 3);
      padTyrePrev[key] = down;
    }
  });
}

function setNextComp(p, i) {
  if (!OPT.tyres) return;
  p.nextComp = i;
  toast(`${p.name} · Prochains pneus : ${COMPOUNDS[i].name}`, "info", 1600);
}

function togglePause() {
  if (!started || raceOver) return;
  paused = !paused;
  pauseOverlay.hidden = !paused;
  lastTs = 0;
}
