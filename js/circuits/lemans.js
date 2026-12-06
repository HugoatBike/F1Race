"use strict";

/* =========================================================
   Circuit : Bugatti (Le Mans, Sarthe) — Grand Prix de France 1967, aujourd'hui MotoGP (4,185 km, 14 virages)
   Il partage la ligne droite des stands, la courbe Dunlop et sa chicane avec le circuit des 24 Heures,
   puis quitte la piste du Mans vers l'épingle de La Chapelle, le Musée, le Garage Vert, le Chemin aux Bœufs,
   le « S » du Garage Bleu et le Raccordement.
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap, ajustée en droites et arcs de cercle
   (écart moyen ~1-2 m par rapport au tracé réel), à l'échelle réelle ; virages les plus serrés élargis à 20 m de rayon.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : milieu de la ligne droite des stands ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (js/circuits/lemans-data.js), dessinées par js/circuits/osm-decor.js :
   tribunes des 24 Heures, stands et paddock, passerelle au-dessus de la piste, musée des 24 Heures, MMArena, aéroport du Mans-Arnage, circuit Maison Blanche, campings, parkings et pins de la Sarthe.
   ========================================================= */
CIRCUITS.lemans = {
  id: "lemans",
  name: "Circuit Bugatti (Le Mans)",
  length: "4,19 km",
  heading: -86.15,
  segments: [
    ["A", "start", 800.2, 19.05], ["A", "T1", 169.7, 34.95], ["S", "s1", 126.4], ["A", "a1", 61.4, -7.38],
    ["A", "T2", 20.0, -54.40], ["A", "a2", 20.0, -8.60], ["A", "a3", 1693.8, -0.86], ["A", "a4", 80.1, 5.90],
    ["A", "T3", 28.8, 56.82], ["A", "a5", 61.1, 7.50], ["S", "s2", 144.1], ["A", "T4", 168.5, -21.73],
    ["S", "s3", 46.0], ["A", "a6", 162.0, 16.98], ["A", "a7", 78.7, 48.78], ["A", "a8", 56.7, 38.98],
    ["A", "T5", 66.6, 75.33], ["A", "a9", 494.3, 12.95], ["A", "a10", 1423.7, 4.75], ["A", "a11", 611.2, -5.44],
    ["A", "a12", 111.8, -6.10], ["A", "T6", 44.2, -121.38], ["A", "a13", 65.9, -11.40], ["A", "a14", 153.9, -33.71],
    ["A", "a15", 362.6, -8.59], ["A", "a16", 3357.9, -5.21], ["A", "a17", 129.4, 4.43], ["A", "T7", 27.0, 86.37],
    ["A", "a18", 327.1, 3.85], ["A", "a19", 70.8, 6.47], ["A", "T8", 23.8, 72.65], ["A", "a20", 142.0, 6.82],
    ["A", "back", 28658.5, -0.61], ["A", "a21", 444.9, -2.06], ["A", "back2", 29567.4, -0.61], ["A", "a22", 383.9, -3.13],
    ["A", "a23", 66.7, -23.76], ["A", "T9", 50.4, -53.00], ["A", "a24", 248.2, 2.16], ["A", "T10", 52.1, 33.16],
    ["A", "a25", 86.1, 22.79], ["S", "s4", 242.1], ["A", "a26", 253.6, 4.99], ["A", "a27", 59.2, 15.49],
    ["A", "T11", 39.9, 36.04], ["A", "a28", 68.9, 30.01], ["A", "a29", 28.7, 22.20], ["A", "a30", 111.8, 4.10],
    ["S", "s5", 46.0], ["A", "T12", 56.0, -60.07], ["A", "a31", 60.1, -44.03], ["A", "a32", 181.1, -8.19],
    ["A", "a33", 4323.0, -1.67], ["A", "a34", 221.1, 2.07], ["A", "T13", 20.8, 85.17], ["A", "a35", 3172.9, 0.55],
    ["A", "a36", 199.3, 4.02], ["A", "T14", 20.0, 73.01], ["A", "a37", 120.4, 1.90], ["S", "pit", 468.0],
    ["A", "a38", 672.0, 1.71]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.33, 0.68],
  // zones DRS
  drsStraights: ["start", "pit", "back", "back2"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "start", "back", "back2",
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "LIGNE DROITE DES STANDS" },
  // tribunes : les vraies (OpenStreetMap) sont dans le décor
  stands: { straights: [], corners: [] },
  // voie des stands à droite (px par rapport à la ligne de départ)
  pit: { s0: -1700, s1: 1000, bay0: -1300, bayGap: 36, building: -1400, side: 1, fit: true },
  halfWidth: 44,
  runoff: 0.9,
  chunkReach: 300,

  theme: {
    ground: "#5f8f3f", bg: "#58853a", gravel: "#d3c39a", wall: "#e3e6e9", pitBuilding: "#eceff2",
    trees: ["#2f5a2e", "#3a6a34", "#46783c"], treeDensity: 0,
    dustGround: "110,125,70"
  }
};

OsmDecor.attach(CIRCUITS.lemans, () => (typeof LEMANS_DATA !== "undefined" ? LEMANS_DATA : null), 1923, { pines: true, scatter: 0.03, grass: "#6f9c4a", scrub: "#6a8a45", wood: "#365f30", labels: "rgba(30,40,25,0.55)",
    roofs: ["#8d939a", "#d8d3c8", "#b4523d", "#e2ddd2", "#a9adb3", "#5e6268"] });
