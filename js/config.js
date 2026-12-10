"use strict";

/* =========================================================
   Réglages et constantes du jeu (aucune logique ici)
   ========================================================= */
const STEP = 1 / 60;            // la physique tourne TOUJOURS à 60 mises à jour/seconde
const MAX_FRAME_TIME = 0.1;
const PX_PER_M = 3.6;           // échelle réelle : 1 m = 3,6 px  ->  1 px/mise à jour = 60 km/h
const KMH_PER_PX = 60;
const TOP_REF = 5.4;            // vitesse de référence pour la barre du HUD
const CAR_LENGTH = 20;          // 5,6 m de long
const COLORS = { p1: "#ff4d4d", p2: "#4da6ff" };

// --- Caméra ---
// Zoom : plus la valeur est PETITE, plus la caméra est LOIN (on voit plus de circuit).
const CAM_ZOOM_SLOW = 1.35;     // zoom quand la voiture est à l'arrêt / lente
const CAM_ZOOM_FAST = 0.90;     // zoom à pleine vitesse
const CAM_LEAD = 14;            // la caméra regarde devant la voiture (0 = centrée sur la voiture)

// --- Ambiance et gameplay ---
const WET_GRIP = 0.72;          // adhérence sur piste mouillée (pluie)
const GEARS = 8;                // nombre de rapports (boîte F1)
const DRS_DRAG = 0.6;           // traînée avec l'aileron ouvert (DRS)

// --- Stratégie : pneus, stands, pénalités ---
const COMPOUNDS = [
  { id: "S", name: L("Soft", "Tendres"), color: "#ff3b3b", grip: 1.07, wear: 1.5 },   // plus d'adhérence, s'usent vite
  { id: "M", name: L("Medium", "Médiums"), color: "#ffd23f", grip: 1.00, wear: 1.0 },
  { id: "H", name: L("Hard", "Durs"), color: "#f2f2f2", grip: 0.94, wear: 0.65 }      // moins d'adhérence, durent longtemps
];
const WEAR_BASE = 1.6e-5;       // usure normale par mise à jour
const WEAR_SLIP = 8.0e-5;       // usure en plus quand ça glisse / patine
const WEAR_LAT = 1.2e-5;        // usure en plus dans les virages rapides
// Voie des stands, depuis le bord de la piste : muret | voie de circulation (toujours libre) | emplacements
const PIT_W = 56;               // largeur totale au niveau des emplacements (px)
const PIT_W_END = 34;           // largeur à l'entrée et à la sortie (voie de circulation seule)
const PIT_FAST = 15;            // milieu de la voie de circulation (px depuis le bord de la piste)
const PIT_BOX = 42;             // milieu des emplacements (27 px plus loin : on passe à côté d'une voiture arrêtée)
const PIT_BAYS = 12;            // nombre d'emplacements
const PIT_LIMIT = 1.3;          // limiteur de vitesse dans la voie (~78 km/h)
const PIT_TIME = 2600;          // durée d'un arrêt (ms)
// Repères de la voie des stands : valeurs par défaut, remplacées par applyCircuit() selon le circuit choisi
let PIT_S0 = -620;              // début de la voie des stands (px avant la ligne d'arrivée)
let PIT_S1 = 700;               // fin de la voie des stands (px après la ligne)
let PIT_SIDE = 1;              // côté de la voie des stands : 1 = à droite (sens de la course), -1 = à gauche
let PIT_BAY0 = -300;            // position du premier emplacement
let PIT_BAY_GAP = 56;           // espace entre deux emplacements
const PIT_GATE = 220;           // longueur de l'entrée et de la sortie de la voie (ailleurs : muret entre piste et voie)
const PIT_MARGIN = 380;         // longueur max de voie avant le 1er et après le dernier emplacement (voies raccourcies)

// Largeur de la voie des stands à l'abscisse rs : elle s'élargit devant les emplacements
function pitWidthAt(rs) {
  const a = PIT_BAY0 - 40, b = PIT_BAY0 + (PIT_BAYS - 1) * PIT_BAY_GAP + 40;
  const out = rs < a ? a - rs : rs > b ? rs - b : 0;             // distance à la zone des emplacements
  return PIT_W - (PIT_W - PIT_W_END) * Math.min(1, out / 60);
}
// Muret des stands entre la piste et la voie, sauf à l'entrée et à la sortie
function pitWallAt(rs) { return OPT.tyres && rs > PIT_S0 + PIT_GATE && rs < PIT_S1 - PIT_GATE; }
const PEN_WARN_COOLDOWN = 4000; // délai minimum entre deux avertissements de limites de piste

// --- Physique F1 (unités : pixels et "par mise à jour", échelle réelle) ---
const GRIP_BASE = 0.028;        // ~1,8 g d'adhérence mécanique
const DOWNFORCE = 0.00144;      // adhérence en plus avec la vitesse² (appui aéro, ~5,5 g à 320 km/h)
const ENGINE = 0.02;            // poussée moteur (patine à basse vitesse)
const TOP_SPEED = 7;
const BRAKE = 0.05;             // ~5 g de freinage
const REVERSE_ENGINE = 0.01;
const REVERSE_TOP = 0.8;
const ENGINE_BRAKE = 0.003;
const DRAG = 0.00016;           // traînée aéro (limite la vitesse max à ~318 km/h)
const ROLL = 0.0004;
const WHEELBASE = 12.6;         // 3,5 m
const SLIP_PEAK = 0.12;         // angle de dérive (rad) où le pneu donne son adhérence maximale
const SLIDE_RATIO = 0.8;        // adhérence restante quand le pneu glisse franchement
// Densité de l'air (1 = niveau de la mer), remplacée par circuit.air : en altitude (Mexico, 2 240 m) l'air est
// moins dense -> moins d'appui aérodynamique ET moins de traînée (virages rapides glissants, vitesse de pointe record)
let AIR_DENSITY = 1;

// --- Aide au virage (pilotes humains uniquement) ---
// Chaque aide garde une MARGE sous la limite d'adhérence : la voiture ne glisse (presque) plus, mais
// un pilote sans aide qui dose bien gaz / frein / volant exploite 100 % des pneus et va plus vite.
//  lat   : virage max autorisé (fraction de l'adhérence latérale disponible) - limiteur de braquage
//  tc    : antipatinage (fraction de la motricité max utilisée à l'accélération)
//  abs   : anti-blocage (fraction du freinage max)
//  slide : dérive max tolérée (x angle de dérive optimal) ; au-delà la voiture est redressée, au prix de la vitesse
//  over  : part du survirage conservée quand l'arrière glisse
//  esc   : contrôle de stabilité : coupe une partie des gaz quand la voiture est en appui dans un virage
// Coût estimé sur un tour parfait (Red Bull Ring) : partielle ~ +2,4 %, complète ~ +4,8 % (≈ +1,5 s et +2,9 s sur 1:01)
const ASSISTS = [
  null,                                                                       // 0 : sans aide
  { lat: 0.92, tc: 0.90, abs: 0.85, slide: 1.5, over: 0.5, esc: 0.25 },       // 1 : partielle
  { lat: 0.85, tc: 0.80, abs: 0.75, slide: 1.1, over: 0, esc: 0.35 }          // 2 : complète
];
// Repère « meilleur tour en course » dans les tableaux de résultats
const FL_TAG = `<span class="flTag" title="${L("Fastest lap", "Meilleur tour")}">${L("FL", "MT")}</span>`;
const ASSIST_LABELS = [L("No assist", "Sans aide"), L("Partial assist", "Aide partielle"), L("Full assist", "Aide complète")];
const ASSIST_SCRUB = 1.0;       // vitesse perdue quand l'aide redresse une glisse (x vitesse latérale supprimée)

// --- Circuit ---
let TRACK_HALF_W = 52;          // demi-largeur de la piste (remplacée par circuit.halfWidth si défini)
const DS = 6;                   // distance entre deux points de la ligne centrale
const CH = 256;                 // taille d'un morceau pré-dessiné du circuit
const CELL = 128;               // grille de recherche pour les collisions
const WORLD_MARGIN = 420;

// --- Pilotes IA ---
const BOT_NAMES = ["Verstappen", "Leclerc", "Hamilton", "Norris", "Piastri", "Russell", "Antonelli", "Alonso", "Stroll", "Gasly", "Colapinto", "Sainz", "Albon", "Hulkenberg", "Bortoleto", "Ocon", "Bearman", "Hadjar", "Lawson", "Perez"];
const BOT_COLORS = ["#200be4", "#d61010", "#d61010", "#e68a22", "#15d6dd", "#15d6dd", "#0e8855", "#116bbe", "#dfdfdf", "#5b7e16", "#504b4d", "#b08968"];
const HUMAN_GRID_POS = 4;       // les humains partent en milieu de grille (pour avoir des dépassements à faire)
// Niveau des bots : jauge de 50 à 150 (100 = normal). Anciennes valeurs (easy/normal/hard) converties.
const BOT_LEVEL_MIN = 50, BOT_LEVEL_MAX = 150, BOT_LEVEL_DEFAULT = 100;
const OLD_LEVELS = { easy: 70, normal: 100, hard: 125 };
function botLevelOf(v) {
  if (OLD_LEVELS[v] !== undefined) return OLD_LEVELS[v];
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.max(BOT_LEVEL_MIN, Math.min(BOT_LEVEL_MAX, n)) : BOT_LEVEL_DEFAULT;
}
// pace : vitesse visée (x profil physique de la piste ; 1 = ce que permet la part d'adhérence exploitée)
// mistake : risque d'erreur par virage · spread : écart de niveau entre le meilleur et le moins bon bot
// perf : bonus d'adhérence et de moteur des bots au-dessus de 100 (+PERF_MAX à 150 ; 0 = EXACTEMENT la même
// voiture que le joueur). Les bots gardent une marge sous la limite pour ne pas glisser : ce bonus la compense.
// Réglage : 0,10 -> niveau 150 ≈ 1:02.4 au Red Bull Ring et ≈ 1:14.4 à Monza (tour seul, sans DRS ni aspiration)
const PERF_MAX = 0.10;
// attack (0 à 1, au-dessus de 100) : les bots exploitent un peu plus l'adhérence (virage 90 % -> 93 %,
// freinage 88 % -> 93 %, voir botRacePlan), ont plus de bonus (perf) et de meilleurs réflexes au départ
function difficultyFor(v) {
  const t = (botLevelOf(v) - 100) / 50;            // -1 (50) … 0 (100) … +1 (150)
  return t <= 0
    ? { pace: 1 + 0.10 * t, mistake: 0.07 - 0.05 * t, spread: 0.75 - 0.10 * t, attack: 0 }
    : { pace: 1, mistake: 0.07 * (1 - t), spread: 0.75 - 0.65 * t, attack: t, perf: 1 + PERF_MAX * t };
}
// Texte affiché sous la jauge
function botLevelLabel(v) {
  const l = botLevelOf(v);
  if (l < 65) return L("Beginner: slow, clumsy bots, ideal for learning", "Débutant : bots lents et maladroits, idéal pour apprendre");
  if (l < 85) return L("Easy: careful bots that often make mistakes", "Facile : bots prudents qui font souvent des erreurs");
  if (l < 110) return L("Normal: good pace, a few mistakes", "Normal : bon rythme, quelques erreurs");
  if (l < 130) return L("Hard: fast and rarely make mistakes", "Difficile : rapides et rarement en faute");
  if (l < 145) return L("Expert: very fast, almost no mistakes", "Expert : très rapides, presque aucune erreur");
  return L("Legend: every bot drives on the limit, very hard to beat", "Légende : tous les bots roulent à la limite, très compliqués à battre");
}

// --- Thème visuel par défaut (un circuit ne redéfinit que les couleurs qui changent : champ "theme") ---
const DEFAULT_THEME = {
  ground: "#28662d",            // herbe autour de la piste
  gravel: "#bba982",            // zone de dégagement (gravier)
  asphalt: "#3c3e43",
  wall: "#454a52",
  kerbBase: "#ececec",
  kerbRed: "#d62828",
  pitBuilding: "#d3d8de",
  trees: ["#1d4a28", "#245c32", "#2d6e3b"],   // 3 teintes d'arbres
  treeDensity: 1,               // 1 = forêt comme Silverstone, 0 = aucun arbre
  bg: "#24472a",                // couleur hors du monde dessiné
  dustGravel: "196,178,138",    // poussière (R,G,B) quand on roule dans le gravier
  dustGround: "78,120,64"       // poussière (R,G,B) quand on roule sur l'herbe / le sable
};

// --- Circuits : chaque fichier de js/circuits/ s'enregistre ici (CIRCUITS.<id> = {...}) ---
const CIRCUITS = {};
const DEFAULT_CIRCUIT = "bahrain";       // 1er Grand Prix de la saison

// --- Disciplines : les onglets du carrousel du menu (js/carousel.js) ---
// Pour en ajouter une : une ligne ici + des circuits avec discipline: "<id>" (sans ce champ, un circuit est en F1).
const DISCIPLINES = [
  { id: "f1", name: L("Formula 1", "Formule 1"), tagline: L("Quick race and 2027 career", "Course rapide et carrière 2027"), accent: "#d62828", circuit: DEFAULT_CIRCUIT },
  { id: "drift", name: "Drift", tagline: L("Points battles and free ride", "Batailles aux points et free ride"), accent: "#8b3dff", circuit: "ebisu_minami" }
];
const DISC_KEY = "divebomb.discipline";
let discipline = "f1";                   // discipline affichée dans le menu
try { const d = localStorage.getItem(DISC_KEY); if (DISCIPLINES.some((x) => x.id === d)) discipline = d; } catch (e) { /* stockage indisponible */ }
const disciplineOf = (c) => (c && c.discipline) || "f1";
const defaultCircuitId = () => DISCIPLINES.find((d) => d.id === discipline).circuit;
// Ordre des menus : le calendrier F1 2027, puis les circuits hors calendrier
const SEASON_ORDER = [
  "bahrain", "jeddah", "australia", "japan", "shanghai", "miami", "canada", "monaco", "portugal", "silverstone",
  "redbull", "spa", "hungary", "monza", "madrid", "baku", "turkey", "singapore", "austin", "mexico", "brazil",
  "lasvegas", "qatar", "abudhabi"
];
function circuitList(disc = discipline) {
  const rank = (c) => { const i = SEASON_ORDER.indexOf(c.id); return i < 0 ? SEASON_ORDER.length : i; };
  return Object.values(CIRCUITS).filter((c) => disciplineOf(c) === disc).sort((a, b) => rank(a) - rank(b));   // tri stable : hors calendrier dans l'ordre de chargement
}
// Titre du groupe d'un circuit dans les menus (séparation saison / autres)
function circuitGroup(c) {
  if (disciplineOf(c) === "drift") return L("Drift circuits", "Circuits de drift");
  return SEASON_ORDER.includes(c.id) ? L("2027 season Grands Prix", "Grands Prix de la saison 2027") : L("Other circuits", "Autres circuits");
}

// --- Stockage local ---
const SETTINGS_KEY = "divebomb.settings", RECORDS_KEY = "divebomb.records", AUTO_KEY = "divebomb.auto";