"use strict";

/* =========================================================
   Circuit : Paul Ricard (Le Castellet, Var) — Grand Prix de France (tracé F1 2018-2022, 5,842 km, 15 virages)
   Le plateau du Castellet : la longue ligne droite du Mistral coupée par une chicane, la courbe de Signes à fond,
   le double droite du Beausset, et les célèbres dégagements asphaltés rayés bleu et rouge.
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap, ajustée en droites et arcs de cercle
   (écart moyen ~1-2 m par rapport au tracé réel), à l'échelle réelle ; virages les plus serrés élargis à 20 m de rayon.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : milieu de la ligne droite des stands ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (js/circuits/paulricard-data.js), dessinées par js/circuits/osm-decor.js :
   garrigue provençale, pins parasols, l'aérodrome du Castellet (piste et taxiways), le karting, le Driving Center et les pistes annexes.
   ========================================================= */
CIRCUITS.paulricard = {
  id: "paulricard",
  name: "Circuit Paul Ricard (Le Castellet)",
  length: "5,84 km",
  heading: -142.45,
  segments: [
    ["A", "start", 24202.7, -1.70], ["A", "a1", 126.0, -10.23], ["A", "T1", 34.5, -62.64], ["S", "s1", 41.9],
    ["A", "a2", 129.3, 4.43], ["A", "T2", 54.7, 58.57], ["A", "a3", 2244.4, 1.60], ["A", "a4", 122.2, 13.13],
    ["A", "a5", 265.7, 6.04], ["A", "a6", 265.9, -9.48], ["S", "s2", 70.0], ["A", "a7", 505.0, -9.53],
    ["A", "a8", 212.8, -7.03], ["A", "a9", 718.4, 13.24], ["A", "a10", 105.5, 7.55], ["A", "T3", 29.2, 42.98],
    ["A", "a11", 57.8, 12.68], ["A", "a12", 1146.5, 0.95], ["A", "a13", 89.4, -5.13], ["A", "a14", 44.5, -46.24],
    ["A", "T4", 54.1, -38.13], ["A", "a15", 79.7, -14.38], ["S", "s3", 48.0], ["A", "T5", 20.0, 116.42],
    ["A", "a16", 3937.2, -0.89], ["A", "a17", 218.6, 3.14], ["A", "a18", 38.5, 31.99], ["A", "T6", 49.1, 57.85],
    ["A", "a19", 159.7, 35.77], ["A", "a20", 270.8, 8.69], ["A", "a21", 2776.1, -0.74], ["A", "a22", 133.3, -7.74],
    ["A", "T7", 49.2, -24.29], ["A", "a23", 105.6, -12.10], ["A", "a24", 550.1, -1.69], ["S", "mistral", 894.0],
    ["A", "a25", 370.2, 1.24], ["A", "a26", 36.9, 40.34], ["A", "a27", 1120.5, -0.87], ["A", "T8", 49.2, -73.02],
    ["A", "a28", 73.1, -23.29], ["A", "a29", 162.6, -6.34], ["A", "a30", 1522.4, 1.96], ["A", "a31", 55.9, 16.41],
    ["A", "T9", 26.7, 73.60], ["A", "a32", 71.9, 8.21], ["A", "a33", 937.3, -1.71], ["A", "a34", 84.4, -21.71],
    ["A", "a35", 1731.3, -4.57], ["A", "a36", 86.7, -10.34], ["S", "mistral2", 533.9], ["A", "a37", 201.5, 4.48],
    ["A", "a38", 104.5, 17.55], ["A", "a39", 275.1, 8.82], ["A", "a40", 94.9, 17.28], ["A", "T10", 223.4, 20.66],
    ["A", "a41", 9232.4, 1.25], ["A", "a42", 141.8, 9.11], ["A", "T11", 96.9, 139.90], ["A", "a43", 42.6, 34.04],
    ["A", "a44", 71.6, 13.92], ["A", "a45", 123.0, 9.23], ["A", "a46", 380.5, 10.54], ["A", "a47", 5856.7, -0.88],
    ["A", "a48", 104.1, -24.27], ["A", "a49", 37.5, -12.54], ["A", "a50", 175.5, -5.91], ["A", "a51", 58.5, -37.15],
    ["A", "T12", 37.4, -55.68], ["A", "a52", 60.1, -17.34], ["A", "a53", 215.7, -4.25], ["A", "T13", 260.0, 37.47],
    ["A", "a54", 215.4, 34.53], ["A", "a55", 461.0, 4.97], ["A", "a56", 184.7, -6.83], ["A", "T14", 74.6, -65.41],
    ["A", "a57", 88.7, -17.00], ["A", "a58", 51.2, -44.68], ["A", "a59", 1341.2, -1.53], ["A", "a60", 539.7, 2.76],
    ["A", "T15", 20.0, 119.65], ["A", "a61", 97.5, 3.23], ["A", "pit", 9686.1, 1.04]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.33, 0.70],
  // zones DRS
  drsStraights: ["start", "pit", "mistral"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "start", "pit",
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { start: "LIGNE DROITE DES STANDS", mistral: "LIGNE DROITE DU MISTRAL" },
  // tribunes : les vraies (OpenStreetMap) sont dans le décor
  stands: { straights: [], corners: [] },
  // voie des stands à droite (px par rapport à la ligne de départ)
  pit: { s0: -1100, s1: 1800, bay0: -300, bayGap: 36, building: -400, side: 1, fit: true },
  halfWidth: 46,
  runoff: 1,
  chunkReach: 300,

  theme: {
    ground: "#8f9a5e", bg: "#88935a", gravel: "#2e5fb4", wall: "#e8eaec", pitBuilding: "#eef0f2",
    trees: ["#4f7a3a", "#5d8a44", "#456d34"], treeDensity: 0,
    dustGround: "150,140,95", dustGravel: "110,120,150"
  }
};

OsmDecor.attach(CIRCUITS.paulricard, () => (typeof PAULRICARD_DATA !== "undefined" ? PAULRICARD_DATA : null), 1971, { pines: true, scatter: 0.05, grass: "#94a463", scrub: "#7f8f52", labels: "rgba(40,45,30,0.55)",
    roofs: ["#e9e6df", "#d8d3c8", "#c7c9cc", "#b9bcc0", "#ece9e2", "#a8442e"] });
