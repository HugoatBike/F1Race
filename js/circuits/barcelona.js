"use strict";

/* =========================================================
   Circuit : Barcelona-Catalunya (Montmeló, près de Barcelone) — Grand Prix d'Espagne (tracé F1 depuis 2023, 4,657 km, 14 virages)
   La longue ligne droite des stands, le grand droite de Renault (virage 3), l'épingle de La Caixa refaite en 2021
   et le dernier secteur rapide sans chicane (deux droites enchaînés vers la ligne droite).
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap, ajustée en droites et arcs de cercle
   (écart moyen ~1-2 m par rapport au tracé réel), à l'échelle réelle ; virages les plus serrés élargis à 20 m de rayon.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : milieu de la ligne droite des stands ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (js/circuits/barcelona-data.js), dessinées par js/circuits/osm-decor.js :
   collines catalanes sèches, champs, pins, parkings et pistes annexes (karting, motocross).
   ========================================================= */
CIRCUITS.barcelona = {
  id: "barcelona",
  name: "Circuit de Barcelona-Catalunya",
  length: "4,66 km",
  heading: 122.42,
  segments: [
    ["S", "start", 801.8], ["A", "a1", 104.2, 7.89], ["A", "a2", 42.9, 18.71], ["A", "a3", 25.5, 23.70],
    ["A", "T1", 51.3, 36.08], ["A", "a4", 153.1, 4.04], ["A", "a5", 265.8, -3.02], ["A", "T2", 59.9, -65.98],
    ["A", "a6", 5280.2, -0.86], ["A", "T3", 107.0, 81.16], ["A", "a7", 139.5, 45.11], ["A", "a8", 237.3, 32.46],
    ["S", "s1", 214.0], ["A", "a9", 230.0, 3.49], ["A", "T4", 54.5, 79.75], ["A", "a10", 75.7, 53.50],
    ["A", "a11", 117.4, 39.70], ["A", "a12", 338.8, 4.86], ["A", "a13", 4305.2, -1.97], ["A", "a14", 81.0, -6.54],
    ["A", "T5", 35.5, -132.07], ["A", "a15", 74.8, -6.59], ["S", "s2", 128.0], ["A", "T6", 214.2, -31.76],
    ["A", "a16", 1824.9, -2.76], ["A", "a17", 71.9, -11.16], ["A", "T7", 35.6, -67.57], ["A", "a18", 64.2, -11.83],
    ["A", "a19", 737.0, 1.40], ["A", "T8", 102.3, 33.90], ["A", "a20", 7549.3, 1.26], ["A", "a21", 266.7, 1.72],
    ["A", "T9", 89.8, 58.71], ["A", "a22", 103.1, 23.50], ["A", "a23", 704.3, 2.14], ["A", "back", 20661.8, -1.25],
    ["A", "a24", 147.6, -5.14], ["A", "a25", 37.4, -20.45], ["A", "a26", 22.0, -33.44], ["A", "T10", 34.9, -45.31],
    ["A", "a27", 64.1, -17.75], ["A", "T11", 102.2, -69.13], ["A", "a28", 1417.6, -0.88], ["A", "a29", 125.0, 7.33],
    ["A", "T12", 57.2, 169.65], ["A", "a30", 138.3, 3.56], ["S", "s3", 134.1], ["A", "T13", 83.8, 73.15],
    ["A", "a31", 6148.1, -1.36], ["A", "a32", 288.7, 3.57], ["A", "a33", 77.2, 26.64], ["A", "T14", 93.9, 57.19],
    ["A", "a34", 254.1, 2.71], ["S", "pit", 222.0]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.34, 0.70],
  // zones DRS
  drsStraights: ["start", "pit", "back"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "back",
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { start: "RECTA PRINCIPAL" },
  // tribunes : les vraies (OpenStreetMap) sont dans le décor
  stands: { straights: [], corners: [] },
  // voie des stands à droite (px par rapport à la ligne de départ)
  pit: { s0: -1300, s1: 1800, bay0: -350, bayGap: 56, building: -450, side: 1, fit: true },
  halfWidth: 44,
  runoff: 0.9,
  chunkReach: 300,

  theme: {
    ground: "#8c9a55", bg: "#86934f", gravel: "#cdb98c", wall: "#e5e7ea", pitBuilding: "#e9ecef",
    trees: ["#3f6a30", "#4b7838", "#3a5f2c"], treeDensity: 0,
    dustGround: "160,145,95"
  }
};

OsmDecor.attach(CIRCUITS.barcelona, () => (typeof BARCELONA_DATA !== "undefined" ? BARCELONA_DATA : null), 1991, { pines: true, scatter: 0.03, grass: "#93a45c", farm: ["#c2ad6c", "#a9b26a", "#cfbf86", "#b39c5e"], labels: "rgba(40,45,30,0.55)",
    roofs: ["#c46a4a", "#d8d3c8", "#bfc3c8", "#e6e1d6", "#a9533a", "#9da2a8"] });
