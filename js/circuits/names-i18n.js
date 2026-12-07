"use strict";

/* Noms des circuits selon la langue (js/i18n.js) : [anglais, français].
   Les fichiers de circuits gardent leur nom français ; ici on le remplace par le nom anglais si besoin.
   La longueur ("5,28 km") passe au point décimal en anglais ("5.28 km").
   Les noms de virages et de lieux dessinés sur les circuits sont en anglais dans les deux langues. */
(function () {
  const NAMES = {
    bahrain: ["Bahrain (Sakhir)", "Bahreïn (Sakhir)"],
    jeddah: ["Jeddah (Corniche)", "Djeddah (Corniche)"],
    baku: ["Baku", "Bakou"],
    brazil: ["Interlagos (Brazil)", "Interlagos (Brésil)"],
    canada: ["Montreal (Gilles Villeneuve)", "Montréal (Gilles-Villeneuve)"],
    imola: ["Imola (Emilia-Romagna)", "Imola (Émilie-Romagne)"],
    lasvegas: ["Las Vegas Strip (USA)", "Las Vegas Strip (États-Unis)"],
    singapore: ["Marina Bay (Singapore)", "Marina Bay (Singapour)"],
    zandvoort: ["Zandvoort (Netherlands)", "Zandvoort (Pays-Bas)"],
    mexico: ["Hermanos Rodríguez (Mexico City)", "Hermanos Rodríguez (Mexico)"]
  };
  for (const c of Object.values(CIRCUITS)) {
    const n = NAMES[c.id];
    if (n) c.name = L(n[0], n[1]);
    if (typeof c.length === "string") c.length = LANG === "fr" ? c.length.replace(".", ",") : c.length.replace(",", ".");
  }
})();
