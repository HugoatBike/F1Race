"use strict";

/* =========================================================
   Chargement des scripts du jeu (index.html ne charge que ce fichier).
   L'ORDRE compte : tous les fichiers partagent le même espace global et s'exécutent dans cet ordre.
   Pour ajouter un fichier (un circuit par exemple) : ajouter son chemin (depuis js/) dans la liste.
   (tools/optimize-lines.js lit aussi cette liste pour trouver les circuits)
   ========================================================= */
const GAME_SCRIPTS = [
  "i18n.js",                           // langue (anglais / français) : en premier
  "icons.js",                          // icônes du menu
  "intro.js",                          // animation d'intro (une fois par session, on peut la passer)
  "config.js",
  // Circuits : un fichier par circuit (il suffit d'en ajouter une ligne ici)
  "circuits/decor-kit.js",
  "circuits/osm-decor.js",             // décor commun Paul Ricard / Barcelone / Nürburgring / Le Mans
  "circuits/silverstone.js",
  "circuits/redbull.js",
  "circuits/spa.js",
  "circuits/austin.js",
  "circuits/monaco.js",
  "circuits/bahrain.js",
  "circuits/jeddah.js",
  "circuits/australia-data.js",
  "circuits/australia.js",
  "circuits/japan-data.js",
  "circuits/japan.js",
  "circuits/canada-data.js",
  "circuits/canada.js",
  "circuits/hungary-data.js",
  "circuits/hungary.js",
  "circuits/zandvoort-data.js",
  "circuits/zandvoort.js",
  "circuits/monza-data.js",
  "circuits/monza.js",
  "circuits/shanghai.js",
  "circuits/miami.js",
  "circuits/imola-data.js",
  "circuits/imola.js",
  "circuits/portugal-data.js",
  "circuits/portugal.js",
  "circuits/turkey-data.js",
  "circuits/turkey.js",
  "circuits/baku-data.js",
  "circuits/baku.js",
  "circuits/madrid-data.js",
  "circuits/madrid.js",
  "circuits/singapore-data.js",
  "circuits/singapore.js",
  "circuits/mexico-data.js",
  "circuits/mexico.js",
  "circuits/brazil-data.js",
  "circuits/brazil.js",
  "circuits/lasvegas-data.js",
  "circuits/lasvegas.js",
  "circuits/abudhabi-data.js",
  "circuits/abudhabi.js",
  "circuits/qatar-data.js",
  "circuits/qatar.js",
  "circuits/paulricard-data.js",
  "circuits/paulricard.js",
  "circuits/barcelona-data.js",
  "circuits/barcelona.js",
  "circuits/nurburgring-data.js",
  "circuits/nurburgring.js",
  "circuits/lemans-data.js",
  "circuits/lemans.js",
  "circuits/drift-circuits.js",        // tous les circuits de drift
  "circuits/racing-lines.js",          // trajectoires des bots (tools/optimize-lines.js)
  "circuits/names-i18n.js",            // noms des circuits selon la langue
  "utils.js",
  "state.js",
  "engine-audio.js",
  "sound.js",
  "input.js",
  "ui.js",
  "track.js",
  "track-render.js",
  "car.js",
  "ai.js",
  "drift.js",                          // discipline drift : voiture, points, bots, free ride
  "race.js",
  "render.js",
  "circuit-preview.js",
  "loading.js",                        // écran de chargement d’une course
  "game.js",
  "carousel.js",                       // carrousel des disciplines (F1, drift…)
  "online.js",
  "chrono.js",                         // après online.js
  "championship.js",                   // après chrono.js
  "qualifying.js",                     // après championship.js
  "career-data.js",                    // grille de la saison (équipes, pilotes)
  "career-intro.js",                   // intro animée du mode carrière
  "career-podium.js",                  // podium animé à la fin d'un GP de carrière
  "career-champion.js",                // fin de saison : le champion fait des donuts
  "career.js"                         // après qualifying.js
];

(function loadGameScripts() {
  const base = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, "")) || "js/";
  for (const f of GAME_SCRIPTS) {
    const s = document.createElement("script");
    s.src = base + f;
    s.async = false;                 // exécutés dans l'ordre de la liste (comme les anciens <script defer>)
    s.onerror = () => console.error("Script introuvable : js/" + f);
    document.head.appendChild(s);
  }
})();
