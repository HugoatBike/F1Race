"use strict";

/* =========================================================
   Circuit : Red Bull Ring (Spielberg, Autriche)
   4,318 km, 10 virages (7 à droite, 3 à gauche), sens horaire.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Le tracé commence au milieu de la ligne droite des stands (= ligne d'arrivée) et se referme à moins d'1 m.
   Le moteur n'a pas de dénivelé : la montée du T1 et la descente vers le T10 ne sont pas rendues.
   ========================================================= */
CIRCUITS.redbull = {
  id: "redbull",
  name: "Red Bull Ring",
  length: "4,32 km",
  segments: [
    ["S", "pit", 280],
    ["A", "Castrol Edge", 45, 90],      // T1 : droite serrée
    ["S", "a", 655],                    // longue montée
    ["A", "T2", 220, -28],              // gauche rapide
    ["S", "b", 469],
    ["A", "Remus", 38, 125],            // T3 : épingle à droite (gros freinage)
    ["S", "c", 377],
    ["A", "Schlossgold", 150, -30],     // T4
    ["S", "d", 95],
    ["A", "T5", 90, 55],
    ["S", "e", 399],
    ["A", "T6", 120, 45],
    ["S", "f", 278],
    ["A", "T7", 60, -40],               // gauche lente
    ["S", "g", 113],
    ["A", "T8", 85, 45],
    ["S", "h", 110],
    ["A", "T9", 70, 50],
    ["S", "i", 463],
    ["A", "Red Bull Mobile", 130, 48],  // T10 : dernier virage, rapide
    ["S", "end", 280]                   // 280 m entre le T10 et la ligne
  ],

  // lignes droites avec zone DRS (noms de segments) : ligne des stands, montée du T1, ligne après le T3
  drsStraights: ["pit", "end", "a", "c"],
  // aucune ligne droite n'est nommée au sol
  straightNames: {},
  // virages dont le nom n'est pas écrit au sol
  hiddenCorners: [],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["Castrol Edge", "Remus", "T5", "T9", "Red Bull Mobile"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },

  // ambiance styrienne : prairie un peu plus claire, forêt plus clairsemée
  theme: { ground: "#3b7a36", treeDensity: 0.55 }
};
