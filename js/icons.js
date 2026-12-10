"use strict";

/* =========================================================
   Icônes simples du menu : dessinées au trait, une seule couleur (celle du texte autour).
   - dans index.html : <span data-ico="flag"></span>, rempli au chargement
   - dans le JS (innerHTML) : ${ico("flag")}
   Pour en ajouter une : un tracé SVG dans une grille de 24 x 24.
   Pour toutes les enlever : ICONS_ON = false.
   ========================================================= */
const ICONS_ON = true;
const ICONS = {
  flag: "M5 21V4M5 4h14v10H5M5 9h14M9.7 4v10M14.3 4v10",
  trophy: "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 20h8M10 18h4",
  helmet: "M3 18v-5a9 9 0 0 1 17.5-3H12a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h9v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  user: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2 20a7 7 0 0 1 14 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.5A7 7 0 0 1 22 20",
  timer: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 9v4l2.5 2M10 2h4M12 2v3",
  steer: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4M3.2 11l6.8 1M20.8 11L14 12M12 14v7",
  play: "M7 4l12 8-12 8z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18",
  sliders: "M4 7h8M16 7h4M4 17h4M12 17h8M14 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M10 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  gamepad: "M7 7h10a5 5 0 0 1 5 5.5c0 3-1 5.5-3 5.5s-2.5-3-4-3H9c-1.5 0-2 3-4 3s-3-2.5-3-5.5A5 5 0 0 1 7 7M8 9.5v3M6.5 11h3M15.5 11h2",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  wrench: "M20.5 7.5a5.5 5.5 0 0 1-7.3 5.2L6.9 19a2.1 2.1 0 0 1-3-3l6.4-6.3a5.5 5.5 0 0 1 7-6.8L14 6.3v3.7h3.7l3.1-3.3z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
  factory: "M3 20V10l6 4v-4l6 4V4h5v16zM7 17h1M11 17h1M15 17h1",
  chart: "M4 4v16h16M7 15l4-4 3 2 5-6",
  save: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  download: "M12 4v11M7.5 10.5L12 15l4.5-4.5M4 20h16",
  upload: "M12 15V4M7.5 8.5L12 4l4.5 4.5M4 20h16",
  aero: "M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h7a2 2 0 1 1-2 2",
  engine: "M7 9h8l3 3h3v5h-3l-2 2H8l-2-2V9zM11 9V6M8 6h6M6 13H3M3 10v6",
  chassis: "M12 4v16M8 4h8M8 20h8M5 2.5v4M19 2.5v4M5 17.5v4M19 17.5v4M5 4.5h14M5 19.5h14M9.5 9h5v5h-5z"
};
function ico(name) {
  return ICONS_ON && ICONS[name] ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>` : "";
}
for (const el of document.querySelectorAll("[data-ico]")) el.outerHTML = ico(el.dataset.ico);
