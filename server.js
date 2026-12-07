"use strict";

/* =========================================================
   Serveur Divebomb Racing
   - sert le jeu (index.html, css/, js/, img/)
   - gère les salons multijoueur (WebSocket) : il ne simule rien,
     il relaie les positions des voitures (et des bots de l'hôte) et synchronise le départ.

   Lancer :  npm install   puis   npm start     (port 3000, ou PORT=xxxx npm start)
   ========================================================= */

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { WebSocketServer } = require("ws");

const ROOT = __dirname;
const PORT = parseInt(process.env.PORT, 10) || 3000;
const MAX_PLAYERS = 12;
const START_TIMEOUT = 30000;   // si un joueur ne répond pas, on lance quand même le départ

/* ---------- Fichiers statiques ---------- */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json"
};
const PUBLIC = new Set(["index.html", "css", "js", "img"]);   // rien d'autre n'est servi (ni server.js, ni node_modules)
/* ---------- Classement chrono ---------- */
// Le disque d'un hébergeur comme Render est effacé à chaque redémarrage/déploiement :
// si UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN sont définis, le classement est
// stocké dans Upstash Redis (persistant). Sinon, fichier local (DATA_DIR ou dossier du jeu).
const LB_FILE = path.join(process.env.DATA_DIR || ROOT, "leaderboard.json");
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "");
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || "";
const REDIS_KEY = process.env.LEADERBOARD_KEY || "divebomb:leaderboard";
const OLD_REDIS_KEY = "f1race:leaderboard";   // clé utilisée avant le changement de nom (migrée automatiquement)
const useRedis = !!(REDIS_URL && REDIS_TOKEN);
const LB_MAX = 50;                               // entrées gardées par circuit/ambiance
const LB_MIN_TIME = 15000, LB_MAX_TIME = 600000; // temps plausibles (ms)
let leaderboard = {};

async function redis(cmd) {
  const r = await fetch(REDIS_URL, {
    method: "POST",
    headers: { Authorization: "Bearer " + REDIS_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmd)
  });
  const o = await r.json();
  if (!r.ok || o.error) throw new Error(o.error || "HTTP " + r.status);
  return o.result;
}

function loadLocal() {
  try { return JSON.parse(fs.readFileSync(LB_FILE, "utf8")) || {}; } catch (e) { return {}; }
}

const lbReady = (async () => {
  if (!useRedis) { leaderboard = loadLocal(); return; }
  for (let i = 0; i < 5; i++) {
    try {
      let raw = await redis(["GET", REDIS_KEY]);
      const fresh = !raw;
      // Ancien nom du jeu (F1 Race) : on reprend les chronos de l'ancienne clé
      if (fresh && !process.env.LEADERBOARD_KEY) raw = await redis(["GET", OLD_REDIS_KEY]);
      // Première utilisation : on reprend le fichier local comme point de départ
      leaderboard = raw ? JSON.parse(raw) : loadLocal();
      if (fresh) await redis(["SET", REDIS_KEY, JSON.stringify(leaderboard)]);
      console.log("Classement chargé depuis Upstash Redis (" + Object.keys(leaderboard).length + " classements)");
      return;
    } catch (e) {
      console.error("Lecture Redis échouée (essai " + (i + 1) + ") :", e.message);
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  // Ne jamais écraser Redis avec un classement vide si on n'a pas pu le lire
  throw new Error("Classement Redis inaccessible");
})();
let lbOk = true;
lbReady.catch((e) => { lbOk = false; console.error(e.message); });

let lbTimer = null;
function saveLeaderboard() {
  clearTimeout(lbTimer);
  lbTimer = setTimeout(() => {
    const data = JSON.stringify(leaderboard);
    if (useRedis) {
      redis(["SET", REDIS_KEY, data]).catch((e) => console.error("Sauvegarde Redis échouée :", e.message));
      return;
    }
    const tmp = LB_FILE + ".tmp";
    fs.writeFile(tmp, data, (err) => { if (!err) fs.rename(tmp, LB_FILE, () => {}); });
  }, 500);
}
function lbKeyOf(c, w) {
  c = String(c || ""); w = String(w || "");
  return /^[a-z0-9_-]{1,32}$/i.test(c) && ["day", "rain", "night"].includes(w) ? c.toLowerCase() + ":" + w : null;
}
// Aide au virage : 0 = sans aide (classement principal), 1 = partielle, 2 = complète (classement « avec aides » à part)
function lbAssist(a) { a = Math.round(Number(a)); return a === 1 || a === 2 ? a : 0; }
const LB_AIDE = ":aide";
const lbBoards = (key) => ({ entries: (leaderboard[key] || []).slice(0, LB_MAX), assisted: (leaderboard[key + LB_AIDE] || []).slice(0, LB_MAX) });
function cleanNameLb(n) { return String(n || "").replace(/[^\wÀ-ÿ \-]/g, "").trim().slice(0, 12) || "Player"; }

function leaderboardApi(req, res) {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
  const json = (code, o) => {
    res.writeHead(code, { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify(o));
  };
  if (req.method === "OPTIONS") { res.writeHead(204, cors); return res.end(); }
  if (!lbOk) return json(503, { error: "Leaderboard unavailable" });
  // Attendre le chargement initial (Redis) avant de lire ou d'écrire
  lbReady.then(() => leaderboardHandle(req, res, json), () => json(503, { error: "Leaderboard unavailable" }));
}

function leaderboardHandle(req, res, json) {
  if (req.method === "GET") {
    let q;
    try { q = new URL(req.url, "http://x").searchParams; } catch (e) { return json(400, { error: "Invalid URL" }); }
    const key = lbKeyOf(q.get("circuit"), q.get("weather"));
    if (!key) return json(400, { error: "Invalid parameters" });
    return json(200, lbBoards(key));
  }
  if (req.method === "POST") {
    let body = "";
    req.on("data", (d) => { body += d; if (body.length > 2048) req.destroy(); });
    req.on("end", () => {
      let m;
      try { m = JSON.parse(body); } catch (e) { return json(400, { error: "Invalid JSON" }); }
      const key = lbKeyOf(m && m.circuit, m && m.weather);
      const time = Math.round(Number(m && m.time));
      if (!key || !(time >= LB_MIN_TIME && time <= LB_MAX_TIME)) return json(400, { error: "Invalid time" });
      const assist = lbAssist(m.assist);
      const lkey = assist ? key + LB_AIDE : key;
      if (!leaderboard[lkey] && Object.keys(leaderboard).length >= 400) return json(400, { error: "Too many leaderboards" });
      const name = cleanNameLb(m.name), low = name.toLowerCase();
      const list = leaderboard[lkey] || (leaderboard[lkey] = []);
      const mine = list.find((e) => e.name.toLowerCase() === low);
      let improved = true;
      if (mine) {
        if (time < mine.time) { mine.time = time; mine.date = Date.now(); if (assist) mine.assist = assist; } else improved = false;
      } else list.push(assist ? { name, time, date: Date.now(), assist } : { name, time, date: Date.now() });
      list.sort((a, b) => a.time - b.time || a.date - b.date);
      if (list.length > LB_MAX) list.length = LB_MAX;
      const rank = list.findIndex((e) => e.name.toLowerCase() === low) + 1;   // 0 = hors du top 50
      saveLeaderboard();
      json(200, { ok: true, improved, rank, assist, ...lbBoards(key) });
    });
    return;
  }
  json(405, { error: "Method not allowed" });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/leaderboard")) return leaderboardApi(req, res);
  let rel;
  try { rel = decodeURIComponent(req.url.split("?")[0]); } catch (e) { res.writeHead(400); return res.end(); }
  if (rel === "/") rel = "/index.html";
  const file = path.normalize(path.join(ROOT, rel));
  const top = path.relative(ROOT, file).split(path.sep)[0];
  if (!file.startsWith(ROOT + path.sep) || !PUBLIC.has(top)) { res.writeHead(404); return res.end("Not found"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(data);
  });
});

/* ---------- Salons ---------- */
const wss = new WebSocketServer({ server, maxPayload: 65536 });
const rooms = new Map();

const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
function broadcast(room, o, exceptId) {
  const s = JSON.stringify(o);
  for (const [id, c] of room.clients) if (id !== exceptId && c.readyState === 1) c.send(s);
}
const playersOf = (room) => [...room.clients].map(([id, c]) => ({ id, name: c.pname, grid: c.grid || 0, assist: c.assist || 0 }));
// place de départ voulue par un joueur : 1 à 51, ou 0 = aléatoire
const cleanGrid = (g) => Math.min(51, Math.max(0, parseInt(g, 10) || 0));
const cleanAssist = (a) => { a = parseInt(a, 10); return a === 1 || a === 2 ? a : 0; };   // aide au virage choisie par le joueur
const sendPlayers = (room) => broadcast(room, { t: "players", players: playersOf(room), host: room.host });

function cleanName(n) {
  return String(n || "").replace(/[^\wÀ-ÿ \-]/g, "").trim().slice(0, 12) || "Player";
}
function uniqueName(room, base) {
  const used = new Set([...room.clients.values()].map((c) => c.pname));
  let name = base, i = 2;
  while (used.has(name)) name = base.slice(0, 10) + i++;
  return name;
}
function cleanCfg(c) {
  c = c && typeof c === "object" ? c : {};
  const o = c.opts && typeof c.opts === "object" ? c.opts : {};
  const opts = {};
  for (const k of ["drs", "tyres", "penalties", "collisions"]) opts[k] = o[k] !== false;
  const circuit = /^[a-z0-9_-]{1,32}$/i.test(String(c.circuit)) ? String(c.circuit) : "";   // circuit choisi par l'hôte
  // championnat : liste des circuits, numéro de la course, graine des bots (mêmes pilotes à chaque course)
  let champ = null;
  if (c.champ && typeof c.champ === "object" && Array.isArray(c.champ.races)) {
    const races = c.champ.races.filter((r) => /^[a-z0-9_-]{1,32}$/i.test(String(r))).slice(0, 30).map(String);
    if (races.length) champ = { races, idx: Math.min(races.length - 1, Math.max(0, parseInt(c.champ.idx, 10) || 0)), seed: (parseInt(c.champ.seed, 10) || 1) | 0 };
  }
  return {
    champ,
    circuit,
    quali: !!c.quali,                  // qualifications (tour lancé) avant la course
    laps: Math.min(99, Math.max(1, parseInt(c.laps, 10) || 3)),
    weather: ["day", "rain", "night"].includes(c.weather) ? c.weather : "day",
    opts,
    // aide au virage imposée par l'hôte : -1 = chacun choisit, 0 = aucune aide pour personne, 1 / 2 = partielle / complète pour tous
    assist: [0, 1, 2].includes(parseInt(c.assist, 10)) ? parseInt(c.assist, 10) : -1,
    bots: Math.min(50, Math.max(0, parseInt(c.bots, 10) || 0)),
    // niveau des bots : 50 à 150 (anciennes valeurs easy/normal/hard converties)
    diff: { easy: 70, normal: 100, hard: 125 }[c.diff] || Math.min(150, Math.max(50, parseInt(c.diff, 10) || 100))
  };
}

// État du championnat envoyé par l'hôte : on ne garde que des champs connus, de taille limitée
function cleanChamp(s) {
  const id = (v) => (/^[a-z0-9_-]{1,32}$/i.test(String(v)) ? String(v) : null);
  const nm = (v) => String(v || "").replace(/[^\wÀ-ÿ \-]/g, "").slice(0, 14);
  const num = (v, max) => Math.min(max, Math.max(0, parseInt(v, 10) || 0));
  const col = (v) => (/^#[0-9a-f]{3,8}$/i.test(String(v)) ? String(v) : "#888888");
  if (!Array.isArray(s.races)) return null;
  const races = s.races.map(id).filter(Boolean).slice(0, 30);
  const points = {}, colors = {};
  for (const [k, v] of Object.entries(s.points || {}).slice(0, 120)) points[nm(k)] = num(v, 100000);
  for (const [k, v] of Object.entries(s.colors || {}).slice(0, 120)) colors[nm(k)] = col(v);
  const history = (Array.isArray(s.history) ? s.history : []).slice(0, 30).map((h) => ({
    circuit: id(h && h.circuit) || "",
    results: (Array.isArray(h && h.results) ? h.results : []).slice(0, 120).map((r) => ({ name: nm(r && r.name), pos: num(r && r.pos, 999), pts: num(r && r.pts, 99), fl: !!(r && r.fl) }))
  }));
  const gained = {};
  for (const [k, v] of Object.entries(s.gained || {}).slice(0, 120)) gained[nm(k)] = num(v, 99);
  return { races, idx: num(s.idx, 30), done: !!s.done, points, colors, history, gained };
}

// Départ synchronisé : chacun construit le circuit puis dit "ready" ; quand tout le monde est prêt, "go"
function go(room) {
  if (room.went) return;
  room.went = true;
  clearTimeout(room.timer);
  broadcast(room, { t: "go" });
}
function checkGo(room) {
  if (room.started && !room.went && [...room.clients.keys()].every((id) => room.ready.has(id))) go(room);
}

function leave(ws) {
  const room = ws.room;
  if (!room) return;
  ws.room = null;
  room.clients.delete(ws.pid);
  if (!room.clients.size) { clearTimeout(room.timer); rooms.delete(room.code); return; }
  if (room.host === ws.pid) room.host = room.clients.keys().next().value;   // l'hôte part : le suivant prend le relais
  broadcast(room, { t: "left", id: ws.pid });
  sendPlayers(room);
  checkGo(room);
}

const ST_NUM = ["x", "y", "a", "vx", "vy", "yr", "th", "bk", "sk", "lap", "sec", "fin", "tt", "pen", "cp", "w", "ps"];
const ST_NULLABLE = ["bl", "ll"];
const BOT_ROW_LEN = 20;        // [id, x, y, a, vx, vy, yr, th, bk, sk, lap, sec, fin, tt, pen, bl, ll, cp, w, ps]

function handle(ws, m) {
  const room = ws.room;
  switch (m.t) {
    case "join": {
      if (room) return;
      const code = String(m.room || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
      if (!code) return send(ws, { t: "err", msg: "Invalid lobby code." });
      let r = rooms.get(code);
      if (!r) {
        if (!m.create) return send(ws, { t: "err", msg: "Lobby not found: check the code (the host must create it first)." });
        r = { code, clients: new Map(), host: null, started: false, went: false, ready: new Set(), nextId: 1, timer: null };
        rooms.set(code, r);
      } else if (m.create) {
        return send(ws, { t: "err", msg: "This lobby code is already taken: pick another one or click “Join”." });
      }
      if (r.started) return send(ws, { t: "err", msg: "A race is already running in this lobby." });
      if (r.clients.size >= MAX_PLAYERS) return send(ws, { t: "err", msg: "Lobby full (" + MAX_PLAYERS + " players max)." });
      ws.room = r;
      ws.pid = r.nextId++;
      ws.pname = uniqueName(r, cleanName(m.name));
      ws.grid = cleanGrid(m.grid);
      ws.assist = cleanAssist(m.assist);
      r.clients.set(ws.pid, ws);
      if (!r.host) r.host = ws.pid;
      send(ws, { t: "welcome", id: ws.pid, room: code, name: ws.pname });
      sendPlayers(r);
      break;
    }
    case "pref":                       // chaque joueur choisit sa place de départ et son aide au virage (dans le salon)
      if (room && !room.started) { ws.grid = cleanGrid(m.grid); if (m.assist !== undefined) ws.assist = cleanAssist(m.assist); sendPlayers(room); }
      break;
    case "cfg":
      if (room && room.host === ws.pid && !room.started) broadcast(room, { t: "cfg", cfg: cleanCfg(m.cfg) }, ws.pid);
      break;
    case "start":
      if (!room || room.host !== ws.pid || room.started) return;
      room.started = true;
      room.went = false;
      room.ready = new Set();
      clearTimeout(room.timer);
      room.timer = setTimeout(() => go(room), START_TIMEOUT);
      broadcast(room, {
        t: "start", cfg: cleanCfg(m.cfg), order: [...room.clients.keys()], players: playersOf(room),
        seed: (Math.random() * 2147483647) | 0          // graine commune : mêmes noms/couleurs de bots partout
      });
      break;
    case "ready":
      if (room && room.started) { room.ready.add(ws.pid); checkGo(room); }
      break;
    case "st": {
      if (!room || !room.started) return;
      const out = { t: "st", id: ws.pid };
      for (const k of ST_NUM) if (typeof m[k] === "number" && isFinite(m[k])) out[k] = m[k];
      for (const k of ST_NULLABLE) out[k] = typeof m[k] === "number" && isFinite(m[k]) ? m[k] : null;
      broadcast(room, out, ws.pid);
      break;
    }
    case "bst": {                      // états des bots : seul l'hôte a le droit de les envoyer
      if (!room || !room.started || room.host !== ws.pid || !Array.isArray(m.b)) return;
      const rows = [];
      for (const r of m.b.slice(0, 100)) {
        if (!Array.isArray(r) || r.length !== BOT_ROW_LEN) continue;
        rows.push(r.map((v, i) => (typeof v === "number" && isFinite(v) ? v : (i === 15 || i === 16 ? null : 0))));
      }
      if (rows.length) broadcast(room, { t: "bst", b: rows }, ws.pid);
      break;
    }
    case "champ": {                    // classement du championnat calculé par l'hôte -> relayé à tous
      if (!room || room.host !== ws.pid || !m.st || typeof m.st !== "object") return;
      const st = cleanChamp(m.st);
      if (st) broadcast(room, { t: "champ", st }, ws.pid);
      break;
    }
    case "qgrid": {                    // fin des qualifications : grille décidée par l'hôte -> relayée, puis 2e départ synchronisé
      if (!room || !room.started || room.host !== ws.pid || !Array.isArray(m.order) || !Array.isArray(m.times)) return;
      const order = m.order.slice(0, 200).map((v) => parseInt(v, 10) || 0);
      const num = (v) => (typeof v === "number" && isFinite(v) ? Math.max(0, Math.min(1e7, Math.round(v))) : null);
      const times = m.times.slice(0, 200).map((r) => (Array.isArray(r) ? [num(r[0]), r[1] ? 1 : 0, r[2] ? 1 : 0] : [null, 0, 0]));
      broadcast(room, { t: "qgrid", order, times }, ws.pid);
      room.went = false;               // chacun dit "ready" après l'écran des qualifications, puis "go"
      room.ready = new Set();
      clearTimeout(room.timer);
      room.timer = setTimeout(() => go(room), START_TIMEOUT);
      break;
    }
    case "over":                       // la course est finie : le salon peut accueillir une nouvelle partie
      if (room && room.started) { room.started = false; room.went = false; clearTimeout(room.timer); }
      break;
  }
}

wss.on("connection", (ws) => {
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });
  ws.on("message", (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch (e) { return; }
    if (m && typeof m === "object") handle(ws, m);
  });
  ws.on("close", () => leave(ws));
  ws.on("error", () => {});
});

// Coupe les connexions mortes (PC éteint, wifi perdu...)
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 15000);

server.listen(PORT, "0.0.0.0", () => {
  console.log(`\nDivebomb Racing: server running on port ${PORT}`);
  console.log(`  On this PC      : http://localhost:${PORT}`);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const i of list || []) if (i.family === "IPv4" && !i.internal) console.log(`  On the network  : http://${i.address}:${PORT}   (share with the other players)`);
  }
  console.log("");
});