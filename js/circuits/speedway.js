"use strict";

/* =========================================================
   Circuit : Speedway (ovale simple, 2,14 km, thème désert) : exemple minimal pour ajouter un circuit
   Deux lignes droites de 600 m reliées par deux demi-tours : la boucle se ferme exactement.
   ========================================================= */
CIRCUITS.speedway = {
  id: "speedway",
  name: "Speedway (désert)",
  length: "2,14 km",
  segments: [
    ["S", "main", 600],
    ["A", "Virage 1", 150, 180],
    ["S", "back", 600],
    ["A", "Virage 2", 150, 180]
  ],
  drsStraights: ["main", "back"],
  straightNames: { main: "Ligne des stands", back: "Ligne arrière" },
  hiddenCorners: [],
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["Virage 1", "Virage 2"] },
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },
  // thème désert : on ne redéfinit que ce qui change (le reste vient de DEFAULT_THEME dans config.js)
  theme: {
    ground: "#d4b483", gravel: "#c29b5c", bg: "#b89a68",
    pitBuilding: "#e6dccb", wall: "#8a8f96",
    trees: ["#4f6b2f", "#5d7a36", "#6b8a3f"], treeDensity: 0.12,   // quelques palmiers
    dustGravel: "194,155,92", dustGround: "212,180,131"
  }
};
