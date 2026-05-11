const SAMPLE_GAMES = [
  {
    game_id: 10,
    title: "Counter-Strike 2",
    genre: "FPS",
    price: 0,
    rating: 9.1,
    description: "Fast-paced multiplayer shooter with competitive team play.",
  },
  {
    game_id: 20,
    title: "Dota 2",
    genre: "MOBA",
    price: 0,
    rating: 8.8,
    description: "Strategic multiplayer battle arena focused on team tactics.",
  },
  {
    game_id: 30,
    title: "Stardew Valley",
    genre: "Simulation",
    price: 14.99,
    rating: 9.5,
    description: "Relaxing farming and life simulation with exploration and crafting.",
  },
  {
    game_id: 40,
    title: "Elden Ring",
    genre: "RPG",
    price: 59.99,
    rating: 9.4,
    description: "Open-world action RPG with challenging combat and exploration.",
  },
  {
    game_id: 50,
    title: "Hades",
    genre: "Roguelike",
    price: 24.99,
    rating: 9.2,
    description: "Fast roguelike dungeon crawler with strong story progression.",
  },
  {
    game_id: 60,
    title: "Civilization VI",
    genre: "Strategy",
    price: 29.99,
    rating: 8.9,
    description: "Turn-based strategy game about building and leading a civilization.",
  },
  {
    game_id: 70,
    title: "Forza Horizon 5",
    genre: "Racing",
    price: 59.99,
    rating: 9.0,
    description: "Open-world racing game with a huge car collection.",
  },
  {
    game_id: 80,
    title: "Portal 2",
    genre: "Puzzle",
    price: 9.99,
    rating: 9.6,
    description: "Puzzle-platform game built around clever physics-based challenges.",
  },
];

const SAMPLE_INTERACTIONS = [
  { user_id: "u1", game_id: 10, hours: 140 },
  { user_id: "u1", game_id: 20, hours: 220 },
  { user_id: "u1", game_id: 60, hours: 45 },
  { user_id: "u2", game_id: 30, hours: 130 },
  { user_id: "u2", game_id: 50, hours: 75 },
  { user_id: "u2", game_id: 80, hours: 40 },
  { user_id: "u3", game_id: 40, hours: 190 },
  { user_id: "u3", game_id: 50, hours: 85 },
  { user_id: "u3", game_id: 10, hours: 30 },
  { user_id: "u4", game_id: 60, hours: 120 },
  { user_id: "u4", game_id: 70, hours: 90 },
  { user_id: "u4", game_id: 20, hours: 50 },
  { user_id: "u5", game_id: 80, hours: 80 },
  { user_id: "u5", game_id: 30, hours: 65 },
  { user_id: "u5", game_id: 10, hours: 25 },
];

const SAMPLE_GRAPH_EDGES = [
  { source: "Counter-Strike 2", target: "Dota 2", weight: 0.55 },
  { source: "Counter-Strike 2", target: "Elden Ring", weight: 0.18 },
  { source: "Stardew Valley", target: "Portal 2", weight: 0.44 },
  { source: "Hades", target: "Elden Ring", weight: 0.52 },
  { source: "Civilization VI", target: "Forza Horizon 5", weight: 0.21 },
  { source: "Dota 2", target: "Civilization VI", weight: 0.37 },
  { source: "Portal 2", target: "Hades", weight: 0.42 },
];

module.exports = {
  SAMPLE_GAMES,
  SAMPLE_INTERACTIONS,
  SAMPLE_GRAPH_EDGES,
};

