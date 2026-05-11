const { MongoClient } = require('mongodb');
const { env } = require('../config/env');
const { SAMPLE_GAMES, SAMPLE_INTERACTIONS } = require('../../data/sampleData');

class MongoService {
  constructor() {
    this.client = null;
    this.db = null;
    this.gamesCollection = null;
    this.interactionsCollection = null;
    this.useSampleData = false;
  }

  async connect() {
    try {
      this.client = new MongoClient(env.mongoUri, { serverSelectionTimeoutMS: 2000 });
      await this.client.connect();
      await this.client.db().command({ ping: 1 });
      this.db = this.client.db(env.mongoDb);
      this.gamesCollection = this.db.collection(env.mongoGamesCollection);
      this.interactionsCollection = this.db.collection(env.mongoInteractionsCollection);
      this.useSampleData = false;
    } catch (error) {
      this.useSampleData = true;
      this.client = null;
      this.db = null;
      this.gamesCollection = null;
      this.interactionsCollection = null;
      console.warn('[MongoService] Falling back to sample data:', error.message);
    }
  }

  getDataSourceLabel() {
    return this.useSampleData ? 'Sample Data' : 'MongoDB';
  }

  async getGames({ query = '', genre = null, maxPrice = null, limit = 200 } = {}) {
    if (this.useSampleData || !this.gamesCollection) {
      return this.filterSampleGames(query, genre, maxPrice, limit);
    }

    const filter = {};
    if (query) {
      filter.title = { $regex: query, $options: 'i' };
    }
    if (genre && genre !== 'All') {
      filter.genre = genre;
    }
    if (maxPrice !== null && maxPrice !== undefined && maxPrice !== '') {
      filter.price = { $lte: Number(maxPrice) };
    }

    const rows = await this.gamesCollection
      .find(filter, { projection: { _id: 0 } })
      .limit(Number(limit))
      .toArray();

    return rows.length ? rows : this.filterSampleGames(query, genre, maxPrice, limit);
  }

  async getGameById(gameId) {
    const games = await this.getGames({ limit: 500 });
    return games.find((game) => String(game.game_id) === String(gameId)) || null;
  }

  async getUserGameInteractions() {
    if (this.useSampleData || !this.interactionsCollection) {
      return SAMPLE_INTERACTIONS.slice();
    }

    const rows = await this.interactionsCollection.find({}, { projection: { _id: 0 } }).toArray();
    return rows.length ? rows : SAMPLE_INTERACTIONS.slice();
  }

  async getAvailableGenres() {
    if (this.useSampleData || !this.gamesCollection) {
      return ['All', ...new Set(SAMPLE_GAMES.map((game) => game.genre))].sort((a, b) => a.localeCompare(b));
    }

    const genres = await this.gamesCollection.distinct('genre');
    const cleaned = genres.filter(Boolean);
    if (!cleaned.length) {
      return ['All', ...new Set(SAMPLE_GAMES.map((game) => game.genre))].sort((a, b) => a.localeCompare(b));
    }
    return ['All', ...cleaned.sort((a, b) => a.localeCompare(b))];
  }

  filterSampleGames(query, genre, maxPrice, limit) {
    const normalizedQuery = String(query || '').toLowerCase().trim();
    const maxPriceNumber = maxPrice === null || maxPrice === undefined || maxPrice === '' ? null : Number(maxPrice);

    const rows = SAMPLE_GAMES.filter((game) => {
      if (normalizedQuery && !game.title.toLowerCase().includes(normalizedQuery)) {
        return false;
      }
      if (genre && genre !== 'All' && game.genre !== genre) {
        return false;
      }
      if (maxPriceNumber !== null && game.price > maxPriceNumber) {
        return false;
      }
      return true;
    });

    return rows.slice(0, Number(limit));
  }
}

module.exports = { MongoService };

