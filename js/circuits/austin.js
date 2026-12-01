"use strict";

/* =========================================================
   Circuit : Circuit des Amériques (Austin, Texas)
   5,513 km, 20 virages, sens anti-horaire (la plupart des virages sont à gauche). Tracé relevé sur le plan
   du circuit puis ajusté en droites et arcs de cercle (écart moyen ~2,5 m par rapport au plan), mis à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (- = gauche)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), en direction du virage 1,
   avec un cap initial (heading) qui reproduit l'orientation du plan.
   Le moteur n'a pas de dénivelé : la montée de 41 m vers le virage 1 n'est pas rendue.
   ========================================================= */
CIRCUITS.austin = {
  id: "austin",
  name: "Austin (COTA)",
  length: "5,51 km",
  heading: 12.30,                // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  segments: [
    ["S", "pit", 357.76],
    ["A", "a1", 1475.2, 6.66],
    ["A", "T1", 35.8, -149.02],
    ["A", "a2", 219.6, -14.65],
    ["A", "a3", 310.6, 15.74],
    ["A", "T2", 114.9, 69.69],
    ["A", "a4", 2250.4, 3.70],
    ["A", "T3", 135.9, -40.13],
    ["A", "T4", 110.2, 46.74],
    ["A", "a5", 134.9, -16.13],
    ["A", "T5", 66.4, -40.92],
    ["A", "a6", 461.6, 5.38],
    ["A", "T6", 111.0, 98.42],
    ["S", "s1", 75.41],
    ["A", "a7", 46.1, -39.91],
    ["A", "T7", 83.2, -23.92],
    ["A", "a8", 258.4, -13.47],
    ["A", "a9", 78.9, 27.01],
    ["A", "T8", 55.0, 78.73],
    ["A", "a10", 169.5, -7.55],
    ["A", "T9", 40.2, -50.70],
    ["A", "a11", 549.2, -5.65],
    ["A", "a12", 1816.8, -3.38],
    ["A", "T10", 77.5, -35.73],
    ["A", "a13", 3825.5, 5.02],
    ["A", "T11", 35.7, -152.74],
    ["S", "s2", 144.55],
    ["A", "back", 3227.7, 17.25],
    ["A", "T12", 37.4, -124.80],
    ["A", "a15", 5327.9, 1.49],
    ["A", "T13", 37.5, 135.68],
    ["A", "a16", 142.9, 13.33],
    ["A", "a17", 49.8, 40.22],
    ["S", "s3", 30.85],
    ["A", "T16", 203.3, -20.91],
    ["A", "T15", 37.0, -169.11],
    ["A", "a18", 1415.3, 5.40],
    ["A", "T14", 87.8, 38.96],
    ["A", "T17", 126.4, 27.80],
    ["A", "a19", 92.6, 26.36],
    ["A", "a20", 311.7, 11.03],
    ["A", "a21", 114.5, 33.21],
    ["A", "T18", 149.5, 39.66],
    ["A", "a22", 1177.1, -7.59],
    ["A", "T19", 49.2, -69.76],
    ["A", "a23", 999.4, -3.52],
    ["A", "a24", 3636.0, 2.50],
    ["A", "T20", 37.4, -120.39],
    ["S", "end", 196.06]
  ],

  // fin des secteurs (fraction de la longueur du tour) : fin du virage 10, fin du virage 17
  sectors: [0.448, 0.822],

  // zones DRS : ligne droite des stands et grande ligne droite entre les virages 11 et 12
  drsStraights: ["pit", "end", "back"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Ligne des stands" },
  // petits arcs intermédiaires dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24"],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["T1", "T11", "T12", "T15", "T20"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },

  // ambiance texane : prairie sèche, très peu d'arbres
  theme: {
    ground: "#5f8a3a", bg: "#557d34", gravel: "#c9b98f",
    trees: ["#4f7a2f", "#5d8a37", "#6c9a42"], treeDensity: 0.1,
    dustGround: "150,165,95"
  }
};
