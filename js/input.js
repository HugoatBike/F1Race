"use strict";

/* =========================================================
   Entrées : clavier, manette (API Gamepad), pause
   Stick gauche ou croix = direction, R2 / X = accélérer, L2 / Carré = freiner, Options = pause,
   L1 / R1 = prochains pneus, flèche du haut = couper le son
   ========================================================= */
window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if (!e.repeat && (e.code === "Escape" || e.code === "KeyP")) togglePause();
  if (!e.repeat && player1) {
    const m1 = { Digit1: 0, Digit2: 1, Digit3: 2 }, m2 = { Digit8: 0, Digit9: 1, Digit0: 2 };
    if (e.code in m1) setNextComp(player1, m1[e.code]);
    if (player2 && e.code in m2) setNextComp(player2, m2[e.code]);
  }
  // M : couper / remettre le son (sauf quand on tape dans un champ texte)
  const typing = e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if (!e.repeat && e.code === "KeyM" && !typing) Sound.toggleMute();
  // C : changer de caméra (P1)
  if (!e.repeat && e.code === "KeyC" && !typing && player1) cycleCam(0);
  // ← → : volume, quand le menu ou la pause est affiché (en course, les flèches servent à conduire)
  if ((e.code === "ArrowLeft" || e.code === "ArrowRight") && !typing && volumeKeysActive()) Sound.stepVolume(e.code === "ArrowRight" ? 1 : -1);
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

/* ---------- Manette Steam (Steam Controller Valve, filaire ou dongle sans fil ; format Steam Deck aussi) ----------
   Hors de Steam, le navigateur ne la voit pas comme une manette (elle imite clavier + souris : "lizard mode").
   On la lit directement en WebHID (Chrome / Edge), on coupe le mode clavier/souris, et on la présente au jeu
   comme une manette "standard" (mêmes numéros de boutons qu'une manette Xbox) : tout le reste marche tel quel.
   Correspondance : stick = direction, R2 = gaz, L2 = frein, A/B/X/Y, LB/RB, clic du pad gauche = croix,
   clic du pad droit = R3 (caméra), Start = pause, Back = select. Retour haptique par les pads tactiles.
   Il faut l'autoriser une fois (bouton du menu) ; ensuite elle est reprise automatiquement. */
const STEAM_VID = 0x28de;
const steamHid = { devs: [] };                           // { dev, pad, haptic: {busy, pending}, lizardAt }
function steamNewPad(n) {
  return {
    id: "Steam Controller (Valve, WebHID)", index: 100 + n, connected: false, mapping: "standard", timestamp: 0,
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
  };
}
function steamPads() { return steamHid.devs.filter((d) => d.pad.connected).map((d) => d.pad); }

// rapport "feature" de 64 octets : [commande, longueur, données...] ; un seul envoi à la fois par manette
function steamSend(d, bytes) {
  const buf = new Uint8Array(64);
  buf.set(bytes);
  d.queue.push(buf);
  const pump = () => {
    if (d.busy || !d.queue.length) return;
    d.busy = true;
    d.dev.sendFeatureReport(0, d.queue.shift()).catch(() => { }).finally(() => { d.busy = false; pump(); });
  };
  pump();
}
// coupe le mode clavier/souris (les boutons ne tapent plus de touches, le pad droit ne bouge plus la souris)
function steamLizardOff(d) {
  steamSend(d, [0x81]);                                                  // efface les raccourcis clavier des boutons
  steamSend(d, [0x87, 0x06, 0x07, 0x07, 0x00, 0x08, 0x07, 0x00]);         // pads gauche / droit : aucun mode souris
  steamSend(d, [0x87, 0x03, 0x18, 0x00, 0x00]);                          // marge du pad droit : 0
  d.lizardAt = performance.now();
}
function steamLizardOn(d) {
  steamSend(d, [0x85]);                                                  // raccourcis clavier par défaut
  steamSend(d, [0x8e]);                                                  // souris par défaut sur le pad droit
}
// impulsion haptique sur un pad tactile (side 0 = droit, 1 = gauche), intensité 0..1, durée en ms
function steamPulse(d, side, mag, ms, hz) {
  if (mag <= 0.01 || ms <= 0) return;
  const period = Math.round(1e6 / hz), on = Math.round(period * (0.15 + 0.6 * clamp(mag, 0, 1)));
  const count = Math.max(1, Math.round((ms * 1000) / period));
  steamSend(d, [0x8f, 0x07, side, on & 0xff, on >> 8, period & 0xff, period >> 8, count & 0xff, count >> 8]);
}
function steamRumble(pad, strong, weak, ms) {
  const d = steamHid.devs.find((x) => x.pad === pad);
  if (!d || d.queue.length > 4) return;                                  // file pleine : on saute (pas de retard)
  steamPulse(d, 1, strong, ms, 120);                                     // gauche : grave (gros moteur)
  steamPulse(d, 0, weak, ms, 280);                                       // droit : aigu (petit moteur)
}

function steamInput(d, e) {
  const v = e.data, n = v.byteLength;
  const o = e.reportId ? -1 : 0;                                         // décalage si le navigateur retire un ID de rapport
  if (n < 12) return;
  const type = v.getUint8(2 + o), pad = d.pad;
  const set = (i, on, val) => { const b = pad.buttons[i]; b.pressed = !!on; b.touched = !!on; b.value = val !== undefined ? val : on ? 1 : 0; };
  const s16 = (at) => v.getInt16(at + o, true) / 32768;
  if (type === 0x03 && n > 4 + o) {                                      // dongle : manette connectée / déconnectée
    const st = v.getUint8(4 + o);
    if (st === 1) pad.connected = false;
    updatePadInfo(); steamStatus();
    return;
  }
  if (type === 0x01 && n >= 24 + o) {                                    // Steam Controller
    const b8 = v.getUint8(8 + o), b9 = v.getUint8(9 + o), b10 = v.getUint8(10 + o);
    set(0, b8 & 0x80); set(1, b8 & 0x20); set(2, b8 & 0x40); set(3, b8 & 0x10);   // A B X Y
    set(4, b8 & 0x08); set(5, b8 & 0x04);                                          // LB RB
    set(6, v.getUint8(11 + o) > 8 || (b8 & 0x02), v.getUint8(11 + o) / 255);      // L2 (analogique)
    set(7, v.getUint8(12 + o) > 8 || (b8 & 0x01), v.getUint8(12 + o) / 255);      // R2 (analogique)
    set(8, b9 & 0x10); set(9, b9 & 0x40); set(16, b9 & 0x20);                      // Back, Start, Steam
    set(10, b10 & 0x40); set(11, b10 & 0x04);                                      // clic stick, clic pad droit
    set(12, b9 & 0x01); set(13, b9 & 0x08); set(14, b9 & 0x04); set(15, b9 & 0x02); // pad gauche cliqué = croix
    // octets 16-19 : stick, sauf quand le pouce est sur le pad gauche (alors c'est la position sur le pad)
    if (!(b10 & 0x08) || (b10 & 0x80)) { pad.axes[0] = s16(16); pad.axes[1] = -s16(18); }
    else { pad.axes[0] = 0; pad.axes[1] = 0; }                                    // pouce sur le pad : stick au repos
    pad.axes[2] = s16(20); pad.axes[3] = -s16(22);                                 // pad droit
  } else if (type === 0x09 && n >= 56 + o) {                             // format Steam Deck
    const b8 = v.getUint8(8 + o), b9 = v.getUint8(9 + o), b10 = v.getUint8(10 + o), b11 = v.getUint8(11 + o);
    const lt = v.getUint16(44 + o, true) / 32767, rt = v.getUint16(46 + o, true) / 32767;
    set(0, b8 & 0x80); set(1, b8 & 0x20); set(2, b8 & 0x40); set(3, b8 & 0x10);
    set(4, b8 & 0x08); set(5, b8 & 0x04);
    set(6, lt > 0.03 || (b8 & 0x02), clamp(lt, 0, 1)); set(7, rt > 0.03 || (b8 & 0x01), clamp(rt, 0, 1));
    set(8, b9 & 0x10); set(9, b9 & 0x40); set(16, b9 & 0x20);
    set(10, b10 & 0x40); set(11, b11 & 0x04);
    set(12, b9 & 0x01); set(13, b9 & 0x08); set(14, b9 & 0x04); set(15, b9 & 0x02);
    pad.axes[0] = s16(48); pad.axes[1] = -s16(50); pad.axes[2] = s16(52); pad.axes[3] = -s16(54);
  } else return;
  pad.timestamp = e.timeStamp || performance.now();
  if (!pad.connected) { pad.connected = true; steamLizardOff(d); updatePadInfo(); steamStatus(); }
  else if (pad.timestamp - d.lizardAt > 5000) steamLizardOff(d);         // certaines manettes le réactivent toutes seules
}

async function steamOpen(dev) {
  try {
    if (steamHid.devs.some((d) => d.dev === dev)) return;
    // seules les interfaces "constructeur" (page 0xFF00) envoient l'état de la manette
    if (dev.collections.length && !dev.collections.some((c) => c.usagePage >= 0xff00)) return;
    if (!dev.opened) await dev.open();
    const d = { dev, pad: steamNewPad(steamHid.devs.length), queue: [], busy: false, lizardAt: 0 };
    steamHid.devs.push(d);
    dev.addEventListener("inputreport", (e) => steamInput(d, e));
    steamLizardOff(d);
    steamStatus();
  } catch (e) { steamStatus(L("Can't open the Steam Controller (used by another application?)", "Impossible d'ouvrir la manette Steam (utilisée par une autre application ?)")); }
}
function steamStatus(msg) {
  const b = document.querySelector("#steamBtn"), s = document.querySelector("#steamInfo");
  if (!b) return;
  b.hidden = !("hid" in navigator);
  const on = steamPads().length;
  if (s) s.textContent = msg || (on ? `${L("Steam Controller active", "Manette Steam active")} (${on})` : steamHid.devs.length ? L("Steam Controller allowed: turn it on to play", "Manette Steam autorisée : allume-la pour jouer") : "");
  if (steamHid.devs.length && !msg) b.textContent = L("Add another Steam Controller", "Ajouter une autre manette Steam");
}
if (typeof navigator !== "undefined" && navigator.hid) {
  const isSteam = (d) => d.vendorId === STEAM_VID;
  navigator.hid.getDevices().then((list) => list.filter(isSteam).forEach(steamOpen)).catch(() => { });   // déjà autorisées
  navigator.hid.addEventListener("connect", (e) => { if (isSteam(e.device)) steamOpen(e.device); });
  navigator.hid.addEventListener("disconnect", (e) => {
    steamHid.devs = steamHid.devs.filter((d) => d.dev !== e.device);
    updatePadInfo(); steamStatus();
  });
  // en quittant la page, la manette redevient clavier/souris (utile hors de Steam)
  window.addEventListener("pagehide", () => steamHid.devs.forEach(steamLizardOn));
  const b = document.querySelector("#steamBtn");
  if (b) b.addEventListener("click", async () => {
    try {
      const list = await navigator.hid.requestDevice({ filters: [{ vendorId: STEAM_VID, usagePage: 0xff00 }] });
      for (const d of list) await steamOpen(d);
      steamHid.devs.forEach((d) => steamPulse(d, 1, 0.8, 150, 150));    // petit retour haptique de confirmation
      if (!list.length) return;
      if (!steamHid.devs.length) steamStatus(L("Pick the “Steam Controller” entry that is neither keyboard nor mouse", "Choisis l'entrée « Steam Controller » qui n'est ni clavier ni souris"));
    } catch (e) { /* fenêtre fermée */ }
  });
  steamStatus();
}

function getPads() {
  const native = typeof navigator !== "undefined" && navigator.getGamepads
    ? Array.from(navigator.getGamepads()).filter((p) => p && p.connected) : [];
  return native.concat(steamPads());
}
function getPad(i) { return i === undefined ? null : getPads()[i] || null; }

function updatePadInfo() {
  if (!padInfo) return;
  const pads = getPads();
  padInfo.textContent = pads.length
    ? `${L("Controller detected:", "Manette détectée :")} ${pads[0].id.split("(")[0].trim()}`
    : L("Controller: press a button to detect it", "Manette : appuie sur un bouton pour la détecter");
}
window.addEventListener("gamepadconnected", updatePadInfo);
window.addEventListener("gamepaddisconnected", updatePadInfo);
updatePadInfo();

/* ---------- Vibrations (toutes manettes : Xbox, PS4, PS5, Switch Pro, génériques) ----------
   Chrome / Edge : vibrationActuator.playEffect("dual-rumble") — gros moteur (strong) + petit moteur (weak).
   Firefox : hapticActuators[0].pulse(intensité, durée).
   Un état continu (vitesse max, vibreurs, herbe, glisse, freinage) est recalculé à chaque pas de physique
   et envoyé ~15 fois/s ; les chocs (murs, contacts, rapports) s'y ajoutent sous forme d'impulsions. */
const haptic = {};                                   // par manette : { strong, weak, impS, impW, impUntil, sentAt, on, gear }
function hapticOf(i) { return haptic[i] || (haptic[i] = { impS: 0, impW: 0, impUntil: 0, sentAt: -1e9, on: false, gear: 1 }); }

/* ---------- Manette PS5 (DualSense) : vibrations par WebHID ----------
   Chrome / Edge ne font pas vibrer la DualSense avec l'API Gamepad : on lui envoie directement
   le rapport de sortie HID (mode "vibration compatible" = 2 moteurs, comme la PS4).
   Il faut l'autoriser une fois (bouton du menu) ; ensuite la manette est reprise automatiquement. */
const DS5_IDS = [[0x054c, 0x0ce6], [0x054c, 0x0df2]];           // DualSense, DualSense Edge
const ds5 = { devs: [], seq: 0 };
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(bytes) { let c = 0xffffffff; for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function isDs5Pad(pad) { return /054c/i.test(pad.id) && /(0ce6|0df2)/i.test(pad.id); }

async function ds5Open(dev) {
  try {
    if (!dev.opened) await dev.open();
    if (ds5.devs.some((d) => d.dev === dev)) return;
    const ids = dev.collections.flatMap((c) => (c.outputReports || []).map((r) => r.reportId));
    ds5.devs.push({ dev, bt: !ids.includes(0x02), timer: 0, busy: false });   // pas de rapport 0x02 = Bluetooth
    ds5Status();
  } catch (e) { ds5Status(L("Can't open the PS5 controller (locked by another application?)", "Impossible d'ouvrir la manette PS5 (fermée par une autre application ?)")); }
}
// envoie l'état des 2 moteurs (0..1) ; la vibration est coupée au bout de "ms" sauf nouvel envoi
function ds5Rumble(d, strong, weak, ms) {
  const common = new Uint8Array(47);
  common[0] = 0x03;                                     // vibration compatible + moteurs (pas les haptiques HD)
  common[2] = Math.round(clamp(weak, 0, 1) * 255);      // moteur droit (petit, aigu)
  common[3] = Math.round(clamp(strong, 0, 1) * 255);    // moteur gauche (gros, grave)
  let id = 0x02, data = common;
  if (d.bt) {                                           // Bluetooth : rapport 0x31 + numéro de séquence + CRC32
    id = 0x31;
    data = new Uint8Array(77);
    data[0] = (ds5.seq = (ds5.seq + 1) & 15) << 4;
    data[1] = 0x10;
    data.set(common, 2);
    const crc = crc32([0xa2, 0x31, ...data.subarray(0, 73)]);
    data[73] = crc & 0xff; data[74] = (crc >>> 8) & 0xff; data[75] = (crc >>> 16) & 0xff; data[76] = crc >>> 24;
  }
  // un seul envoi à la fois ; le dernier état demandé est toujours envoyé ensuite (un "stop" n'est jamais perdu)
  d.pending = [id, data];
  const pump = () => {
    if (d.busy || !d.pending) return;
    const [rid, buf] = d.pending; d.pending = null; d.busy = true;
    d.dev.sendReport(rid, buf).catch(() => { }).finally(() => { d.busy = false; pump(); });
  };
  pump();
  clearTimeout(d.timer);
  if (strong > 0 || weak > 0) d.timer = setTimeout(() => ds5Rumble(d, 0, 0, 0), ms + 30);
}
// la n-ième DualSense de l'API Gamepad correspond à la n-ième ouverte en WebHID
function ds5For(pad) {
  if (!ds5.devs.length || !isDs5Pad(pad)) return null;
  const n = getPads().filter(isDs5Pad).indexOf(pad);
  return ds5.devs[Math.max(0, n)] || ds5.devs[0];
}
function ds5Status(msg) {
  const b = document.querySelector("#ds5Btn"), s = document.querySelector("#ds5Info");
  if (!b) return;
  b.hidden = !("hid" in navigator);
  if (s) s.textContent = msg || (ds5.devs.length ? `${L("PS5 vibration enabled", "Vibrations PS5 activées")} (${ds5.devs.length} ${L("controller", "manette")}${ds5.devs.length > 1 ? "s" : ""})` : "");
  if (ds5.devs.length && !msg) b.textContent = L("Add another PS5 controller", "Ajouter une autre manette PS5");
}
if (typeof navigator !== "undefined" && navigator.hid) {
  const match = (d) => DS5_IDS.some(([v, p]) => d.vendorId === v && d.productId === p);
  navigator.hid.getDevices().then((list) => list.filter(match).forEach(ds5Open)).catch(() => { });     // déjà autorisées
  navigator.hid.addEventListener("connect", (e) => { if (match(e.device)) ds5Open(e.device); });
  navigator.hid.addEventListener("disconnect", (e) => { ds5.devs = ds5.devs.filter((d) => d.dev !== e.device); ds5Status(); });
  const b = document.querySelector("#ds5Btn");
  if (b) b.addEventListener("click", async () => {
    try {
      const list = await navigator.hid.requestDevice({ filters: DS5_IDS.map(([vendorId, productId]) => ({ vendorId, productId })) });
      for (const d of list) await ds5Open(d);
      if (ds5.devs.length) ds5.devs.forEach((d) => ds5Rumble(d, 0.6, 0.6, 250));   // petite vibration de confirmation
    } catch (e) { /* fenêtre fermée */ }
  });
  ds5Status();
}

function sendRumble(pad, strong, weak, ms) {
  if (!pad) return;
  strong = clamp(strong, 0, 1); weak = clamp(weak, 0, 1);
  if (pad.mapping === "standard" && pad.index >= 100) { steamRumble(pad, strong, weak, ms); return; }   // manette Steam (WebHID)
  const d5 = ds5For(pad);
  if (d5) { ds5Rumble(d5, strong, weak, ms); return; }
  const act = pad.vibrationActuator;
  try {
    if (act && act.playEffect) {
      if (strong <= 0 && weak <= 0) { if (act.reset) act.reset().catch(() => { }); return; }
      const type = act.effects && !act.effects.includes("dual-rumble") ? act.effects[0] : "dual-rumble";
      act.playEffect(type, { startDelay: 0, duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => { });
      return;
    }
    const h = pad.hapticActuators && pad.hapticActuators[0];
    if (h && h.pulse) h.pulse(Math.max(strong, weak * 0.8), strong <= 0 && weak <= 0 ? 0 : ms);
  } catch (e) { /* manette sans vibration */ }
}

// Impulsion ponctuelle (choc, contact, passage de rapport)
function rumble(padIndex, strong, weak, ms) {
  if (padIndex === undefined || !OPT.rumble) return;
  const h = hapticOf(padIndex), now = performance.now();
  if (now > h.impUntil) { h.impS = 0; h.impW = 0; }
  h.impS = Math.max(h.impS, strong); h.impW = Math.max(h.impW, weak);
  h.impUntil = Math.max(h.impUntil, now + ms);
  h.sentAt = -1e9;                                   // envoi immédiat au prochain pas
}
// manette d'un pilote humain (P1 = 1re manette, P2 = 2e)
function padOf(p) { return p === player1 ? 0 : p === player2 ? 1 : undefined; }

// Vibration continue, appelée à chaque pas de physique pour chaque humain
function padHaptics(p, padIndex) {
  if (padIndex === undefined) return;
  const pad = getPad(padIndex);
  if (!pad) return;
  const h = hapticOf(padIndex), now = performance.now();
  if (!OPT.rumble) { if (h.on) { sendRumble(pad, 0, 0, 0); h.on = false; } return; }   // vibrations désactivées
  let s = 0, w = 0;
  if (started && !paused && !p.finished) {
    const v = p.velocity;
    // vitesse max : bourdonnement qui monte en approchant de la pointe (~300 km/h et plus)
    const vmax = clamp((v - 4.75) / 0.5, 0, 1) * (p.thr > 0.5 ? 1 : 0.4);
    if (vmax > 0) { w = Math.max(w, 0.12 + 0.4 * vmax); s = Math.max(s, 0.08 * vmax + (stepCount % 6 < 2 ? 0.06 * vmax : 0)); }
    // vibreurs : martèlement régulier (rythme lié à la vitesse)
    if (p.zone === 1 && v > 0.6) {
      const beat = Math.floor((p.kerbPhase = (p.kerbPhase || 0) + v) / 14) % 2;
      s = Math.max(s, beat ? 0.45 : 0.15); w = Math.max(w, 0.5);
    }
    // herbe / gravier : secousses irrégulières
    if ((p.zone === 2 || p.zone === 3) && v > 0.3) {
      const k = Math.min(1, v / 2.5);
      s = Math.max(s, (0.25 + Math.random() * 0.35) * k); w = Math.max(w, 0.35 * k);
    }
    // glisse, patinage, blocage de roues
    if (p.skid > 0.3) w = Math.max(w, Math.min(0.7, (p.skid - 0.3) * 0.9));
    // gros freinage à haute vitesse
    if (p.brk > 0.5 && v > 2) s = Math.max(s, 0.12 * p.brk);
    // passage de rapport : petit coup sec
    if (p.gear > h.gear && p.thr > 0.5) rumble(padIndex, 0.25, 0.3, 45);
    h.gear = p.gear;
  }
  if (now < h.impUntil) { s = Math.max(s, h.impS); w = Math.max(w, h.impW); }
  const active = s > 0.01 || w > 0.01;
  if (active && now - h.sentAt > 66) { sendRumble(pad, s, w, 120); h.sentAt = now; h.on = true; }
  else if (!active && h.on) { sendRumble(pad, 0, 0, 0); h.on = false; }
}
// arrêt de toutes les vibrations (pause, fin de course)
function stopRumble() {
  getPads().forEach((pad, i) => { sendRumble(pad, 0, 0, 0); const h = hapticOf(i); h.on = false; h.impUntil = 0; });
}

// Le volume se règle aux flèches quand on n'est pas en train de piloter : menu principal ou menu pause
function volumeKeysActive() {
  return (menu && !menu.hidden) || (pauseOverlay && !pauseOverlay.hidden);
}

// Manette, en permanence (même dans le menu, quand la boucle de jeu ne tourne pas) :
// croix ↑ = son on/off ; croix ← → = volume dans le menu / la pause (maintenir = répétition)
const padMutePrev = {}, padVolRep = {};
function pollPadMute() {
  const now = performance.now();
  getPads().forEach((pad, i) => {
    const btn = (b) => !!(pad.buttons[b] && pad.buttons[b].pressed);
    const down = btn(12);
    if (down && !padMutePrev[i]) Sound.toggleMute();
    padMutePrev[i] = down;
    const dir = volumeKeysActive() ? (btn(15) ? 1 : 0) - (btn(14) ? 1 : 0) : 0;
    const r = padVolRep[i] || (padVolRep[i] = { dir: 0, next: 0 });
    if (dir && dir !== r.dir) { Sound.stepVolume(dir); r.next = now + 380; }
    else if (dir && now >= r.next) { Sound.stepVolume(dir); r.next = now + 90; }
    r.dir = dir;
  });
}
// Masque la souris pendant qu'on pilote (ni pause, ni résultats, ni menu)
function updateRaceCursor() {
  const racing = !!gameBox && !gameBox.hidden && !(pauseOverlay && !pauseOverlay.hidden) && !(results && !results.hidden);
  if (gameBox && gameBox.classList.contains("racing") !== racing) gameBox.classList.toggle("racing", racing);
}
(function padUiLoop() {
  pollPadMute();
  updateRaceCursor();
  requestAnimationFrame(padUiLoop);
})();

// Fusionne clavier et manette : gaz / frein de 0 à 1, direction de -1 à 1
function readInput(c, padIndex) {
  if (c.ai) return { throttle: c.ai.throttle, brake: c.ai.brake, steer: c.ai.steer, analog: true };   // pilote IA
  let throttle = c.forward && keys[c.forward] ? 1 : 0;
  let brake = c.backward && keys[c.backward] ? 1 : 0;
  let steer = (c.right && keys[c.right] ? 1 : 0) - (c.left && keys[c.left] ? 1 : 0);
  let analog = false, hand = !!(c.hand && keys[c.hand]);             // frein à main (drift)
  const pad = getPad(padIndex);
  if (pad) {
    const dz = (v) => (Math.abs(v) < PAD_DEADZONE ? 0 : (v - Math.sign(v) * PAD_DEADZONE) / (1 - PAD_DEADZONE));
    const ax = dz(pad.axes[0] || 0);
    const dpad = (pad.buttons[15] && pad.buttons[15].pressed ? 1 : 0) - (pad.buttons[14] && pad.buttons[14].pressed ? 1 : 0);
    if (ax) { steer = ax; analog = true; } else if (dpad) steer = dpad;
    const val = (i) => (pad.buttons[i] ? pad.buttons[i].value : 0);
    throttle = Math.max(throttle, val(7), val(0));
    brake = Math.max(brake, val(6), val(2));
    hand = hand || val(5) > 0.5 || val(1) > 0.5;                     // R1 ou rond
  }
  return { throttle, brake, steer, analog, hand };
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

/* ---------- Caméras : C (P1) ou R3 (chaque manette pour son pilote) ----------
   0 = vue carte (nord en haut, la caméra regarde devant la voiture)
   1 = poursuite : la vue tourne avec la voiture (toujours vers le haut), placée en bas de l'écran pour voir loin devant
   2 = proche : comme la poursuite, plus zoomée */
const CAM_MODES = [
  { name: L("Map view", "Vue carte"), rot: false },
  { name: L("Chase camera", "Caméra poursuite"), rot: true, zoom: 0.9, y: 0.7 },
  { name: L("Close camera", "Caméra proche"), rot: true, zoom: 1.3, y: 0.72 }
];
const camMode = [0, 1].map((i) => { const m = storeGet("divebomb.cam" + i, 0); return m >= 0 && m < CAM_MODES.length ? m : 0; });
function cycleCam(idx) {
  camMode[idx] = (camMode[idx] + 1) % CAM_MODES.length;
  storeSet("divebomb.cam" + idx, camMode[idx]);
  const p = humans[idx] || (idx === 0 ? player1 : player2);
  toast(`${p && player2 ? p.name + " · " : ""}${CAM_MODES[camMode[idx]].name}`, "info", 1400);
}
const padCamPrev = {};
function pollPadCam() {
  getPads().forEach((pad, idx) => {
    if (idx > 1) return;
    const down = !!(pad.buttons[11] && pad.buttons[11].pressed);   // R3 (clic du stick droit)
    if (down && !padCamPrev[idx] && (idx === 0 ? player1 : player2)) cycleCam(idx);
    padCamPrev[idx] = down;
  });
}

function setNextComp(p, i) {
  if (!OPT.tyres) return;
  p.nextComp = i;
  toast(`${p.name} · ${L("Next tyres:", "Prochains pneus :")} ${COMPOUNDS[i].name}`, "info", 1600);
}

function togglePause() {
  if (!started || raceOver) return;
  paused = !paused;
  pauseOverlay.hidden = !paused;
  if (paused) stopRumble();
  lastTs = 0;
}
