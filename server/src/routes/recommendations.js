const express = require('express');
const { getRecommendationsForUser, getUserClusterProfiles } = require('../services/insightsService');

function createRecommendationsRouter(mongoService) {
  const router = express.Router();

  router.get('/clusters', async (_req, res) => {
    try {
      const interactions = await mongoService.getUserGameInteractions();
      const items = getUserClusterProfiles(interactions, 100);
      res.json({ items: items.clusters, total_clusters: items.total_clusters, dataSource: mongoService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load user clusters', details: error.message });
    }
  });

  router.get('/', async (_req, res) => {
    try {
      const games = await mongoService.getGames({ limit: 10 });
      const items = games.map((game) => ({
        game_id: game.game_id,
        title: game.title,
        genre: game.genre,
        price: game.price,
        score: 100,
        reason: 'Popular game',
      }));

      res.json({ items, count: items.length, dataSource: mongoService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load popular games', details: error.message });
    }
  });

  router.get('/:userId', async (req, res) => {
    try {
      const topN = Number(req.query.topN || 5);
      const games = await mongoService.getGames({ limit: 500 });
      const interactions = await mongoService.getUserGameInteractions();
      const items = getRecommendationsForUser(req.params.userId, interactions, games, topN);

      res.json({
        items,
        count: items.length,
        dataSource: mongoService.getDataSourceLabel(),
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load recommendations', details: error.message });
    }
  });

  return router;
}

module.exports = { createRecommendationsRouter };

