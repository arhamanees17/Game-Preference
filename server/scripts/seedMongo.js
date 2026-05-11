const path = require('path');
const { MongoClient } = require('mongodb');
const { SAMPLE_GAMES, SAMPLE_INTERACTIONS } = require('../data/sampleData');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function seedMongo() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
  const dbName = process.env.MONGO_DB || 'steam_analytics';
  const gamesCollectionName = process.env.MONGO_GAMES_COLLECTION || 'games';
  const interactionsCollectionName = process.env.MONGO_INTERACTIONS_COLLECTION || 'user_interactions';

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
  await client.connect();

  try {
    const db = client.db(dbName);
    const games = db.collection(gamesCollectionName);
    const interactions = db.collection(interactionsCollectionName);

    await Promise.all([
      games.deleteMany({}),
      interactions.deleteMany({}),
    ]);

    if (SAMPLE_GAMES.length) {
      await games.insertMany(SAMPLE_GAMES.map((game) => ({ ...game })));
    }

    if (SAMPLE_INTERACTIONS.length) {
      await interactions.insertMany(SAMPLE_INTERACTIONS.map((interaction) => ({ ...interaction })));
    }

    await games.createIndex({ game_id: 1 }, { unique: true });
    await interactions.createIndex({ user_id: 1, game_id: 1 }, { unique: true });

    console.log(`MongoDB seeded: ${SAMPLE_GAMES.length} games, ${SAMPLE_INTERACTIONS.length} interactions`);
  } finally {
    await client.close();
  }
}

seedMongo().catch((error) => {
  console.error('MongoDB seeding failed:', error);
  process.exit(1);
});

