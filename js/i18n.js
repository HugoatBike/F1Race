"use strict";

/* =========================================================
   Langue du site : anglais par défaut, français en option (bouton EN / FR en haut à droite du menu).
   - L(en, fr) : renvoie le texte dans la langue choisie (à utiliser pour tout texte affiché par le JS)
   - le HTML de index.html est écrit en anglais ; I18N_FR le traduit en français au chargement
   - changer de langue recharge la page (tous les textes sont recalculés)
   ========================================================= */
const LANG_KEY = "divebomb.lang";
const LANG = (() => { try { return localStorage.getItem(LANG_KEY) === "fr" ? "fr" : "en"; } catch (e) { return "en"; } })();
function L(en, fr) { return LANG === "fr" ? fr : en; }
// Nombre décimal dans la langue choisie : 5.28 (en) / 5,28 (fr)
function numL(n, digits) { const s = Number(n).toFixed(digits ?? 1); return LANG === "fr" ? s.replace(".", ",") : s; }
// Rang : 1st, 2nd, 3rd, 4th (en) / 1re, 2e (fr)
function ordL(n) {
  if (LANG === "fr") return n + (n === 1 ? "re" : "e");
  const t = n % 100, u = n % 10;
  return n + (t >= 11 && t <= 13 ? "th" : u === 1 ? "st" : u === 2 ? "nd" : u === 3 ? "rd" : "th");
}
// Messages d'erreur du serveur (server.js, en anglais) traduits en français
const SERVER_MSG_FR = {
  "Leaderboard unavailable": "Classement indisponible", "Invalid URL": "URL invalide", "Invalid parameters": "Paramètres invalides",
  "Invalid JSON": "JSON invalide", "Invalid time": "Temps invalide", "Too many leaderboards": "Trop de classements",
  "Method not allowed": "Méthode non autorisée", "Invalid lobby code.": "Code de salon invalide.",
  "Lobby not found: check the code (the host must create it first).": "Salon introuvable : vérifie le code (l'hôte doit d'abord le créer).",
  "This lobby code is already taken: pick another one or click “Join”.": "Ce code de salon est déjà utilisé : choisis-en un autre ou clique sur « Rejoindre ».",
  "A race is already running in this lobby.": "Une course est déjà en cours dans ce salon."
};
function serverMsgL(msg) {
  if (LANG !== "fr" || !msg) return msg;
  if (SERVER_MSG_FR[msg]) return SERVER_MSG_FR[msg];
  const full = /^Lobby full \((\d+) players max\)\.$/.exec(msg);
  return full ? `Salon complet (${full[1]} joueurs max).` : msg;
}
function setLang(lang) {
  if (lang === LANG) return;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* stockage indisponible */ }
  location.reload();
}

// Textes fixes de index.html (anglais -> français)
const I18N_FR = {
  "Set up your race, then pick a game mode": "Règle ta course, puis choisis un mode de jeu",
  "Quick race": "Course rapide",
  "2027 Career": "Carrière 2027",
  "Race": "Course",
  "Laps": "Tours",
  "Conditions": "Ambiance",
  "Day": "Jour",
  "Rain": "Pluie",
  "Night": "Nuit",
  "Starting tyres": "Pneus de départ",
  "Soft": "Tendres",
  "Medium": "Médiums",
  "Hard": "Durs",
  "Qualifying before the race": "Qualifications avant la course",
  "Opponents": "Adversaires",
  "Number of bots": "Nombre de bots",
  "Grid position": "Place sur la grille",
  "Random": "Aléatoire",
  "Bot skill": "Niveau des bots",
  "Normal: good pace, a few mistakes": "Normal : bon rythme, quelques erreurs",
  "Lobby": "Salon",
  "Steering assist": "Aide au virage",
  "(host's choice)": "(choix de l'hôte)",
  "Everyone chooses": "Chacun choisit",
  "No assist for anyone": "Aucune aide pour personne",
  "Partial assist for all": "Aide partielle pour tous",
  "Full assist for all": "Aide complète pour tous",
  "Start the race": "Lancer la course",
  "Online championship": "Championnat en ligne",
  "Click the circuits in race order (each one only once). All players stay in the lobby between races; same bots in every race. Points: 25-18-15-12-10-8-6-4-2-1, +1 for fastest lap (top 10).": "Clique sur les circuits dans l'ordre des courses (chacun une seule fois). Tous les joueurs restent dans le salon entre les courses ; mêmes bots à chaque course. Points : 25-18-15-12-10-8-6-4-2-1, +1 pour le meilleur tour (top 10).",
  "Pick at least 1 circuit": "Choisis au moins 1 circuit",
  "Leave the lobby": "Quitter le salon",
  "Play": "Jouer",
  "1 Player": "1 Joueur",
  "against the bots": "contre les bots",
  "2 Players": "2 Joueurs",
  "on the same PC": "sur le même PC",
  "Time trial": "Chrono",
  "Championship": "Championnat",
  "several races": "plusieurs courses",
  "Time trial leaderboard": "Classement chrono",
  "A single driver, the same tyres for everyone, unlimited laps, flying start. Leaving the track invalidates the lap. Circuit and conditions: those of the “Race” card. Times set with the steering assist go into a separate leaderboard: the main leaderboard is the one without assist.": "Un seul pilote, pneus identiques pour tous, tours illimités, départ lancé. Sortir de la piste invalide le tour. Circuit et ambiance : ceux de la carte « Course ». Les temps réalisés avec l'aide au virage vont dans un classement à part : le classement principal est celui sans aide.",
  "Championship (F1 points)": "Championnat (points F1)",
  "Click the circuits in race order (each one only once). Laps, conditions, number and skill of the bots: those set on the left. Points: 25-18-15-12-10-8-6-4-2-1, +1 for fastest lap (top 10).": "Clique sur les circuits dans l'ordre des courses (chacun une seule fois). Tours, ambiance, nombre et niveau des bots : ceux réglés à gauche. Points : 25-18-15-12-10-8-6-4-2-1, +1 pour le meilleur tour (top 10).",
  "Online multiplayer": "Multijoueur en ligne",
  "several PCs": "plusieurs PC",
  "Name": "Pseudo",
  "Server": "Serveur",
  "Join": "Rejoindre",
  "Settings": "Réglages",
  "No assist": "Sans aide",
  "Partial": "Partielle",
  "Full": "Complète",
  "Features (on / off)": "Fonctionnalités (activer / désactiver)",
  "Sound (V10 engine, tyres, rain)": "Son (moteur V10, pneus, pluie)",
  "Team radio": "Messages radio",
  "Visual effects (shake, vignette, dust)": "Effets visuels (tremblements, vignette, poussière)",
  "DRS and slipstream": "DRS et aspiration",
  "Tyres and pit stops": "Pneus et arrêts aux stands",
  "Penalties (track limits)": "Pénalités (limites de piste)",
  "Car-to-car collisions": "Collisions entre voitures",
  "Live standings": "Classement en direct",
  "Gearbox and shift lights": "Boîte de vitesses et voyants",
  "Ghost (time trial)": "Fantôme (contre-la-montre)",
  "Controller vibration": "Vibrations de la manette",
  "Enable all": "Tout activer",
  "Disable all": "Tout désactiver",
  "Enable PS5 controller vibration": "Activer les vibrations manette PS5",
  "Connect a Steam Controller": "Connecter une manette Steam",
  "Controls": "Commandes",
  "Keyboard": "Clavier",
  "Controller": "Manette",
  "Throttle": "Gaz",
  "Brake / reverse": "Frein / arrière",
  "Steering": "Direction",
  "Left stick": "Stick gauche",
  "Next tyres": "Prochains pneus",
  "Camera": "Caméra",
  "Restart lap (time trial)": "Relancer le tour (chrono)",
  "Esc": "Échap",
  "or": "ou",
  "Sound on / off": "Son on / off",
  "D-pad ↑": "Croix ↑",
  "Changing tyres: enter the pit lane and stop in your box.": "Changer de pneus : entre dans la voie des stands et arrête-toi dans ton emplacement.",
  "Automatic DRS and slipstream behind another car.": "DRS et aspiration automatiques derrière une autre voiture.",
  "Online: WASD or arrow keys to drive; the host picks laps, conditions and shared options.": "En ligne : WASD ou flèches pour conduire ; l'hôte choisit tours, ambiance et options communes.",
  "Esc or P to resume": "Échap ou P pour reprendre",
  "Volume: ← → or D-pad left / right · Mute: M or D-pad ↑": "Volume : ← → ou croix gauche / droite · Muet : M ou croix ↑",
  "Resume": "Reprendre",
  "End session": "Terminer la session",
  "Restart": "Recommencer",
  "Track preview": "Aperçu du circuit",
  "Random starting position": "Place de départ aléatoire",
  "Your name": "Ton pseudo",
  "Mute (M)": "Couper le son (M)",
  "One flying lap for everyone at the same time: the results set the starting grid.": "Un tour lancé pour tout le monde en même temps : le classement décide la grille de départ.",
  "solo hot laps, online ranking": "tours lancés en solo, classement en ligne",
  "Create a lobby": "Créer un salon",
  "or join a friend": "ou rejoins un ami",
  "Lobby code": "Code du salon",
  "Server address (advanced)": "Adresse du serveur (avancé)",
  "Works in Chrome or Edge": "Fonctionne avec Chrome ou Edge",
  "alone, no timer, no laps": "seul, sans chrono ni tours",
  "Races are won on points: angle × speed. Link your drifts to raise the multiplier; hitting a wall or leaving the track loses the current combo.": "Les courses se gagnent aux points : angle × vitesse. Enchaîne les glisses pour faire monter le multiplicateur ; toucher un mur ou sortir de la piste fait perdre le combo en cours.",
  "Click the circuits in race order (each one only once). The drift points of each race set the finishing order, which earns 25-18-15-12-10-8-6-4-2-1.": "Clique sur les circuits dans l'ordre des courses (chacun une seule fois). Les points de drift décident du classement de chaque course, qui rapporte 25-18-15-12-10-8-6-4-2-1.",
  "Donuts: almost stopped, hold throttle, steering and handbrake.": "Donuts : presque à l'arrêt, garde gaz, volant et frein à main.",
  "Handbrake": "Frein à main",
  "Space": "Espace",
  "Right Shift": "Maj droite",
  "Back on track (free ride)": "Remise en piste (free ride)",
  "Start a drift: steer and tap the handbrake, or steer fully at full throttle.": "Partir en glisse : tourne et donne un coup de frein à main, ou braque à fond plein gaz.",
  "In a drift, the steering sets the angle: into the corner for more, countersteer for less, then swing to the other side.": "En glisse, le volant règle l'angle : vers l'intérieur pour en prendre plus, contre-braque pour en perdre, puis bascule de l'autre côté.",
  "Track map": "Plan du circuit",
  "Race view": "Vue de la course"
};

// Traduit le HTML fixe (texte des éléments + title / placeholder / aria-label) et installe le bouton de langue
(function i18nStatic() {
  document.documentElement.lang = LANG;
  if (LANG === "fr") {
    const norm = (s) => s.replace(/\s+/g, " ").trim();
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const k = norm(n.nodeValue);
      if (k && I18N_FR[k] !== undefined) {
        const lead = /^\s/.test(n.nodeValue) ? " " : "", trail = /\s$/.test(n.nodeValue) ? " " : "";
        n.nodeValue = lead + I18N_FR[k] + trail;
      }
    }
    for (const attr of ["title", "placeholder", "aria-label"]) {
      for (const el of document.querySelectorAll(`[${attr}]`)) {
        const k = norm(el.getAttribute(attr));
        if (I18N_FR[k] !== undefined) el.setAttribute(attr, I18N_FR[k]);
      }
    }
  }
  const head = document.querySelector("#menu .menuHead");
  if (head) {
    const box = document.createElement("div");
    box.className = "langSwitch";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", L("Language", "Langue"));
    for (const [code, label, title] of [["en", "EN", "English"], ["fr", "FR", "Français"]]) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.title = title;
      b.setAttribute("aria-pressed", String(code === LANG));
      b.addEventListener("click", () => setLang(code));
      box.appendChild(b);
    }
    head.appendChild(box);
  }
})();
