"use strict";

/* =========================================================
   Données du MODE CARRIÈRE : la grille de la saison (équipes, pilotes, numéros)
   Tout se modifie ici, sans toucher à js/career.js.

   Équipes : aero / engine / chassis = niveau de la voiture au début de la saison (sur 100)
     - aéro    : appui aérodynamique (virages rapides)
     - moteur  : accélération et vitesse de pointe
     - châssis : adhérence mécanique (virages lents, freinages)
     85 = la voiture de base du jeu ; chaque point d'écart = ±0,15 % (100 = +2,25 %)
   Pilotes : rating = talent (0,78 à 0,98) : vitesse et régularité du bot
   ========================================================= */
const CAREER_SEASON = 2027;

const CAREER_TEAMS = [
  { id: "mclaren", name: "McLaren", color: "#ff8000", aero: 92, engine: 91, chassis: 91 },
  { id: "mercedes", name: "Mercedes", color: "#27f4d2", aero: 90, engine: 93, chassis: 90 },
  { id: "redbull", name: "Red Bull", color: "#3671c6", aero: 91, engine: 88, chassis: 90 },
  { id: "ferrari", name: "Ferrari", color: "#e8002d", aero: 89, engine: 90, chassis: 89 },
  { id: "aston", name: "Aston Martin", color: "#229971", aero: 88, engine: 86, chassis: 84 },
  { id: "williams", name: "Williams", color: "#00a0de", aero: 83, engine: 91, chassis: 82 },
  { id: "rb", name: "Racing Bulls", color: "#c8d8ff", aero: 83, engine: 88, chassis: 81 },
  { id: "alpine", name: "Alpine", color: "#ff87bc", aero: 81, engine: 91, chassis: 80 },
  { id: "haas", name: "Haas", color: "#ededed", aero: 80, engine: 90, chassis: 80 },
  { id: "audi", name: "Audi", color: "#7a7f85", aero: 79, engine: 85, chassis: 79 },
  { id: "cadillac", name: "Cadillac", color: "#d4af37", aero: 77, engine: 90, chassis: 76 }
];

const CAREER_DRIVERS = [
  { id: "nor", name: "Lando Norris", code: "NOR", number: 4, team: "mclaren", rating: 0.95 },
  { id: "pia", name: "Oscar Piastri", code: "PIA", number: 81, team: "mclaren", rating: 0.94 },
  { id: "rus", name: "George Russell", code: "RUS", number: 63, team: "mercedes", rating: 0.93 },
  { id: "ant", name: "Kimi Antonelli", code: "ANT", number: 12, team: "mercedes", rating: 0.88 },
  { id: "ver", name: "Max Verstappen", code: "VER", number: 3, team: "redbull", rating: 0.98 },
  { id: "had", name: "Isack Hadjar", code: "HAD", number: 6, team: "redbull", rating: 0.85 },
  { id: "lec", name: "Charles Leclerc", code: "LEC", number: 16, team: "ferrari", rating: 0.95 },
  { id: "ham", name: "Lewis Hamilton", code: "HAM", number: 44, team: "ferrari", rating: 0.92 },
  { id: "alo", name: "Fernando Alonso", code: "ALO", number: 14, team: "aston", rating: 0.90 },
  { id: "str", name: "Lance Stroll", code: "STR", number: 18, team: "aston", rating: 0.78 },
  { id: "alb", name: "Alexander Albon", code: "ALB", number: 23, team: "williams", rating: 0.87 },
  { id: "sai", name: "Carlos Sainz", code: "SAI", number: 55, team: "williams", rating: 0.90 },
  { id: "law", name: "Liam Lawson", code: "LAW", number: 30, team: "rb", rating: 0.82 },
  { id: "lin", name: "Arvid Lindblad", code: "LIN", number: 41, team: "rb", rating: 0.80 },
  { id: "gas", name: "Pierre Gasly", code: "GAS", number: 10, team: "alpine", rating: 0.86 },
  { id: "col", name: "Franco Colapinto", code: "COL", number: 43, team: "alpine", rating: 0.78 },
  { id: "oco", name: "Esteban Ocon", code: "OCO", number: 31, team: "haas", rating: 0.83 },
  { id: "bea", name: "Oliver Bearman", code: "BEA", number: 87, team: "haas", rating: 0.84 },
  { id: "hul", name: "Nico Hülkenberg", code: "HUL", number: 27, team: "audi", rating: 0.84 },
  { id: "bor", name: "Gabriel Bortoleto", code: "BOR", number: 5, team: "audi", rating: 0.83 },
  { id: "per", name: "Sergio Pérez", code: "PER", number: 11, team: "cadillac", rating: 0.84 },
  { id: "bot", name: "Valtteri Bottas", code: "BOT", number: 77, team: "cadillac", rating: 0.83 }
];

// Grands Prix de nuit : ambiance « nuit » proposée par défaut
const CAREER_NIGHT_RACES = ["bahrain", "jeddah", "singapore", "lasvegas", "qatar", "abudhabi"];
