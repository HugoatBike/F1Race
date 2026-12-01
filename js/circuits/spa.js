"use strict";

/* =========================================================
   Circuit : Spa-Francorchamps (Belgique)
   7,004 km, 19 virages, sens horaire. Tracé relevé sur le plan officiel du circuit puis ajusté en
   droites et arcs de cercle (écart moyen < 3 m par rapport au plan), mis à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), en direction de La Source,
   avec un cap initial (heading) qui reproduit l'orientation du plan : le circuit s'affiche comme sur la carte.
   Le moteur n'a pas de dénivelé : la compression d'Eau Rouge et la montée du Raidillon ne sont pas rendues.
   ========================================================= */
CIRCUITS.spa = {
  id: "spa",
  name: "Spa-Francorchamps",
  length: "7,00 km",
  heading: 135.30,                // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  segments: [
    ["S", "pit", 218.68],
    ["A", "a1", 84.8, 30.72],
    ["A", "a2", 39.2, 36.84],
    ["A", "La Source", 39.1, 32.29],
    ["A", "a3", 39.5, 40.78],
    ["A", "a4", 654.7, 30.79],
    ["A", "a5", 1253.8, -9.38],
    ["A", "a6", 362.2, -10.25],
    ["A", "Eau Rouge", 168.9, 47.16],
    ["A", "a7", 249.2, -12.53],
    ["A", "a8", 331.5, -16.11],
    ["A", "a9", 1012.1, 14.13],
    ["A", "a10", 1510.6, 6.45],
    ["S", "kemmel", 598.43],
    ["A", "a11", 122.6, 30.02],
    ["A", "Les Combes", 95.8, 29.27],
    ["A", "a12", 97.5, -22.15],
    ["A", "a13", 80.7, -37.49],
    ["A", "a14", 573.9, 5.09],
    ["A", "Malmedy", 84.3, 61.51],
    ["A", "a15", 2373.8, 3.78],
    ["A", "a16", 2997.1, 2.05],
    ["A", "a17", 88.1, 29.85],
    ["A", "Bruxelles", 48.6, 58.74],
    ["A", "a18", 41.9, 53.98],
    ["A", "a19", 83.9, 37.21],
    ["S", "s1", 87.94],
    ["A", "a20", 77.3, -39.64],
    ["A", "a21", 80.1, -35.24],
    ["A", "a22", 1884.9, 11.84],
    ["A", "a23", 241.3, -18.85],
    ["A", "a24", 95.9, -47.50],
    ["A", "Pouhon", 203.4, -46.37],
    ["A", "a25", 151.8, -43.58],
    ["A", "a26", 2131.3, 8.18],
    ["A", "a27", 91.2, 30.35],
    ["A", "Les Fagnes", 66.8, 49.28],
    ["A", "a28", 454.1, 6.66],
    ["A", "a29", 100.8, -28.06],
    ["A", "a30", 69.2, -42.57],
    ["A", "a31", 420.7, -14.29],
    ["A", "a32", 357.8, 15.39],
    ["A", "Campus", 60.8, 44.38],
    ["A", "a33", 83.3, 32.92],
    ["A", "a34", 322.2, 21.18],
    ["A", "Paul Frere", 100.5, 50.73],
    ["A", "a35", 430.9, 33.53],
    ["A", "a36", 839.5, 20.18],
    ["A", "a37", 418.4, -16.99],
    ["A", "a38", 344.6, -18.66],
    ["A", "a39", 636.0, -18.29],
    ["A", "Blanchimont", 151.4, -36.01],
    ["A", "a40", 1179.4, 8.31],
    ["A", "a41", 951.9, 10.47],
    ["A", "a42", 1499.3, 3.40],
    ["A", "a43", 93.6, 26.28],
    ["A", "a44", 60.2, 22.58],
    ["A", "Chicane", 39.9, -20.10],
    ["A", "a45", 39.8, -36.48],
    ["A", "a46", 105.4, -16.00],
    ["S", "end", 200.47]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.32, 0.66],

  // zones DRS : ligne droite des stands et ligne droite du Kemmel (de la sortie du Raidillon aux Combes)
  drsStraights: ["pit", "end", "kemmel"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Ligne des stands", kemmel: "Ligne droite du Kemmel" },
  // petits arcs intermédiaires dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46"],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["La Source", "Les Combes", "Bruxelles", "Les Fagnes", "Campus", "Chicane"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },

  // ambiance ardennaise : forêt dense et sombre
  theme: {
    ground: "#245c2b", bg: "#1d4423",
    trees: ["#143a1f", "#1a4a28", "#235a33"], treeDensity: 1
  }
};
