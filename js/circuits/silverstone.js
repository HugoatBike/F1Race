"use strict";

/* =========================================================
   Circuit : Silverstone (Grand Prix)
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Le tracé commence au début de la ligne droite des stands (= ligne d'arrivée) et doit se refermer.
   ========================================================= */
CIRCUITS.silverstone = {
  id: "silverstone",
  name: "Silverstone",
  length: "5,89 km",
  segments: [
    ["S", "pit", 317.2920],
    ["A", "Abbey", 280, 47.39988],
    ["S", "s1", 40.4769],
    ["A", "Farm", 320, -41.52341],
    ["S", "s2", 122.9501],
    ["A", "Village", 55, 83.27101],
    ["S", "s3", 92.9400],
    ["A", "The Loop", 50, -130.62429],
    ["S", "s4", 60.4442],
    ["A", "Aintree", 110, -46.75275],
    ["S", "Wellington", 551.7803],
    ["A", "Brooklands", 75, -72.58082],
    ["S", "s5", 71.2130],
    ["A", "Luffield", 70, 173.35152],
    ["S", "s6", 102.1992],
    ["A", "Woodcote", 260, 61.19305],
    ["S", "NatPits", 429.8136],
    ["A", "Copse", 170, 86.45781],
    ["S", "s7", 92.6650],
    ["A", "Maggotts", 220, -37.23454],
    ["S", "s8", 25.2317],
    ["A", "Becketts", 130, 63.70337],
    ["S", "s9", 25.1725],
    ["A", "Becketts2", 130, -58.34056],
    ["S", "s10", 25.2299],
    ["A", "Chapel", 160, 55.44641],
    ["S", "Hangar", 800.0000],
    ["A", "Stowe", 150, 100.38078],
    ["S", "s11", 173.1958],
    ["A", "Vale", 65, -51.85203],
    ["S", "s12", 112.1127],
    ["A", "Club", 70, 127.70457],
    ["S", "s13", 207.6851]
  ],

  // lignes droites avec zone DRS (noms de segments)
  drsStraights: ["pit", "Wellington", "Hangar", "s13"],
  // lignes droites dont le nom est écrit au sol : segment -> texte
  straightNames: { pit: "Hamilton Straight", Wellington: "Wellington Straight", NatPits: "National Pits Straight", Hangar: "Hangar Straight" },
  // virages dont le nom n'est pas écrit au sol
  hiddenCorners: ["Becketts2"],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["Abbey", "Copse", "Stowe", "Club", "Luffield"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 }
};
