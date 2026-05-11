require('dotenv').config();

const env = {
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017',
  mongoDb: process.env.MONGO_DB || 'steam_analytics',
  mongoGamesCollection: process.env.MONGO_GAMES_COLLECTION || 'games',
  mongoInteractionsCollection: process.env.MONGO_INTERACTIONS_COLLECTION || 'user_interactions',
  neo4jUri: process.env.NEO4J_URI || 'bolt://localhost:7687',
  neo4jUser: process.env.NEO4J_USER || 'neo4j',
  neo4jPassword: process.env.NEO4J_PASSWORD || 'neo4j_password',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

module.exports = { env };

