"use strict";

/* =========================================================
   Circuit : Nürburgring GP-Strecke (Eifel, Allemagne) — Grand Prix d'Europe / d'Allemagne (5,148 km, 15 virages)
   L'épingle Castrol (virage 1), la boucle de la Mercedes-Arena, le Dunlop-Kehre, les S Michael Schumacher,
   la chicane NGK et le Coca-Cola-Kurve, au milieu de la forêt de l'Eifel (la Nordschleife part juste à côté).
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap, ajustée en droites et arcs de cercle
   (écart moyen ~1-2 m par rapport au tracé réel), à l'échelle réelle ; virages les plus serrés élargis à 20 m de rayon.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : milieu de la ligne droite des stands ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (js/circuits/nurburgring-data.js), dessinées par js/circuits/osm-decor.js :
   forêt de sapins de l'Eifel, tronçons de la Nordschleife et du circuit Sprint, le ring°werk, les hôtels, les parkings.
   ========================================================= */
CIRCUITS.nurburgring = {
  id: "nurburgring",
  name: "Nürburgring (GP-Strecke)",
  length: "5,15 km",
  heading: 134.60,
  segments: [
    ["S", "start", 302.0], ["A", "a1", 748.7, 15.38], ["A", "T1", 20.0, 130.22], ["A", "a2", 198.8, 19.29],
    ["A", "a3", 919.6, 1.74], ["A", "a4", 160.1, -5.91], ["A", "T2", 59.0, -109.94], ["A", "a5", 91.4, -10.43],
    ["A", "a6", 430.6, -12.77], ["A", "a7", 180.3, -7.71], ["A", "a8", 62.7, -27.33], ["A", "a9", 34.3, -25.07],
    ["A", "a10", 22.6, -24.44], ["A", "T3", 36.0, -79.51], ["A", "a11", 20341.0, 0.06], ["A", "a12", 97.2, 10.55],
    ["A", "a13", 35.4, 12.23], ["A", "T4", 21.3, 56.84], ["A", "a14", 90.1, 18.75], ["A", "a15", 2207.7, 5.02],
    ["A", "a16", 233.7, 6.35], ["S", "s_ford", 175.5], ["A", "a17", 101.2, -12.74], ["A", "T5", 68.7, -57.23],
    ["A", "a18", 111.1, -11.52], ["A", "a19", 6297.4, 0.62], ["A", "a20", 56.5, 22.21], ["A", "a21", 26.5, 28.31],
    ["A", "T6", 43.3, 52.99], ["A", "a22", 58.0, 20.55], ["A", "a23", 7933.1, 0.64], ["A", "a24", 652.8, -31.72],
    ["A", "a25", 8303.7, 0.17], ["A", "a26", 181.7, 5.67], ["A", "a27", 59.3, 9.57], ["A", "a28", 34.3, 54.95],
    ["A", "a29", 39.8, 17.42], ["A", "a30", 38.5, 34.99], ["A", "T7", 40.9, 72.35], ["S", "dunlop", 259.0],
    ["A", "a31", 213.1, -4.84], ["A", "a32", 58.7, -15.43], ["A", "T8", 113.6, -42.65], ["A", "a33", 3328.9, 0.25],
    ["A", "a34", 191.4, 7.78], ["A", "T9", 101.8, 22.77], ["A", "a35", 250.4, 4.14], ["A", "a36", 5904.9, 1.50],
    ["A", "a37", 1869.0, -3.00], ["A", "a38", 591.0, 2.11], ["A", "a39", 6240.4, -0.79], ["A", "a40", 100.9, -6.62],
    ["A", "T10", 38.8, -66.36], ["A", "a41", 65.7, -9.93], ["S", "s1", 117.9], ["A", "a42", 141.5, 3.20],
    ["A", "T11", 53.4, 47.66], ["A", "a43", 98.3, 21.56], ["A", "a44", 43.6, 22.84], ["A", "a45", 118.4, 10.70],
    ["S", "bit", 320.5], ["A", "a46", 199.4, 10.17], ["A", "a47", 85.6, 9.37], ["A", "T12", 178.3, 15.97],
    ["S", "back", 403.3], ["A", "a48", 170.5, -2.77], ["A", "T13", 34.0, -43.32], ["A", "a49", 103.4, -9.34],
    ["A", "a50", 273.1, 3.78], ["A", "T14", 45.1, 30.78], ["A", "a51", 98.0, 19.78], ["A", "a52", 588.4, 3.70],
    ["S", "s2", 84.0], ["A", "a53", 200.4, 5.15], ["A", "a54", 25.3, 18.09], ["A", "T15", 53.0, 48.83],
    ["A", "a55", 38.2, 21.77], ["A", "a56", 67.2, 15.34], ["A", "a57", 47.8, 27.96], ["A", "a58", 123.5, 9.33],
    ["S", "pit", 316.0]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.36, 0.72],
  // zones DRS
  drsStraights: ["start", "pit", "back"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { start: "START-ZIEL-GERADE" },
  // tribunes : les vraies (OpenStreetMap) sont dans le décor
  stands: { straights: [], corners: [] },
  // voie des stands à droite (px par rapport à la ligne de départ)
  pit: { s0: -1500, s1: 1150, bay0: -1050, bayGap: 36, building: -1150, side: 1, fit: true },
  halfWidth: 44,
  runoff: 0.9,
  chunkReach: 300,

  theme: {
    ground: "#4f7f37", bg: "#486f32", gravel: "#c9bb94", wall: "#d9dde1", pitBuilding: "#e3e6ea",
    trees: ["#264d2a", "#2e5a31", "#356638"], treeDensity: 0,
    dustGround: "90,110,60"
  }
};

OsmDecor.attach(CIRCUITS.nurburgring, () => (typeof NURBURGRING_DATA !== "undefined" ? NURBURGRING_DATA : null), 1927, { conifers: true, scatter: 0.02, wood: "#2f5a2c", woodEdge: "#284e26", grass: "#5f8c42", scrub: "#5a7c3d", labels: "rgba(240,245,235,0.6)",
    roofs: ["#5e6268", "#8d939a", "#b4523d", "#d8d3c8", "#4a4e54", "#a9adb3"] });
