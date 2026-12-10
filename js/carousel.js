"use strict";

/* =========================================================
   Carrousel des disciplines, en haut du menu (F1, drift… : liste DISCIPLINES dans config.js)
   À charger APRÈS game.js (setDiscipline).
   Flèches, clic sur une carte voisine, points ou glissement du doigt : la discipline affichée change,
   et tout le menu en dessous suit (circuits, modes de jeu). Le carrousel boucle.
   ========================================================= */
(function () {
  const box = document.querySelector("#discCarousel");
  if (!box) return;
  const n = DISCIPLINES.length;
  const chevron = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg>`;
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", L("Discipline", "Discipline"));
  box.innerHTML = `
    <div class="discView"><div class="discTrack">${DISCIPLINES.map((d, i) => `
      <button type="button" class="discCard" data-i="${i}" style="--accent:${d.accent}">
        <span class="discText"><b>${d.name}</b><small>${d.tagline}</small></span>
        <canvas width="200" height="92" aria-hidden="true"></canvas>
      </button>`).join("")}</div></div>
    <button type="button" class="discNav prev" aria-label="${L("Previous discipline", "Discipline précédente")}">${chevron(-1)}</button>
    <button type="button" class="discNav next" aria-label="${L("Next discipline", "Discipline suivante")}">${chevron(1)}</button>
    <div class="discDots" aria-hidden="true">${DISCIPLINES.map(() => "<i></i>").join("")}</div>`;
  const trackEl = box.querySelector(".discTrack"), cards = [...box.querySelectorAll(".discCard")], dots = [...box.querySelectorAll(".discDots i")];
  const index = () => DISCIPLINES.findIndex((d) => d.id === discipline);

  // voiture de chaque carte
  cards.forEach((c, i) => {
    const g = c.querySelector("canvas").getContext("2d");
    if (DISCIPLINES[i].id === "drift") { g.drawImage(driftSprite("#8b3dff"), 0, 0); return; }
    const img = new Image();
    img.onload = () => { const h = img.height * (200 / img.width); g.drawImage(img, 0, (92 - h) / 2, 200, h); };
    img.src = "img/car_1.png";
  });

  function sync() {
    const k = index();
    trackEl.style.setProperty("--i", k);
    cards.forEach((c, i) => { c.classList.toggle("on", i === k); c.setAttribute("aria-pressed", String(i === k)); });
    dots.forEach((d, i) => d.classList.toggle("on", i === k));
  }
  // dir : sens du défilement (le contenu du menu arrive du même côté)
  function go(k, dir) {
    k = (k + n) % n;
    if (k === index() || (window.NetQ && window.NetQ.locked())) return;      // invité d'un salon : l'hôte choisit
    setDiscipline(DISCIPLINES[k].id);
    const cols = menu.querySelector(".menuCols");
    cols.style.setProperty("--from", dir > 0 ? "40px" : "-40px");
    cols.classList.remove("discIn");
    void cols.offsetWidth;                                                   // relance l'animation
    cols.classList.add("discIn");
  }
  box.querySelector(".prev").addEventListener("click", () => go(index() - 1, -1));
  box.querySelector(".next").addEventListener("click", () => go(index() + 1, 1));

  // glissement (doigt ou souris)
  let x0 = null, swiped = false;
  box.addEventListener("pointerdown", (e) => { x0 = e.clientX; swiped = false; });
  window.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) < 45) return;
    swiped = true;
    go(index() + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  window.addEventListener("pointercancel", () => { x0 = null; });
  cards.forEach((c, i) => c.addEventListener("click", () => { if (swiped) swiped = false; else go(i, i - index()); }));

  window.addEventListener("disciplinechange", sync);
  sync();
})();
