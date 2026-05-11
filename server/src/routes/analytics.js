const express = require('express');
const {
  getAnalyticsOverview,
  getTrendingGames,
  getUserClusterProfiles,
  getClusterProfile,
} = require('../services/insightsService');

function createAnalyticsRouter(mongoService, neo4jService) {
  const router = express.Router();

  router.get('/overview', async (_req, res) => {
    try {
      const games = await mongoService.getGames({ limit: 500 });
      const interactions = await mongoService.getUserGameInteractions();
      const stats = await neo4jService.getStatistics();
      const overview = getAnalyticsOverview(games, interactions, stats);

      res.json({ ...overview, dataSource: `${mongoService.getDataSourceLabel()} + ${neo4jService.getDataSourceLabel()}` });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load analytics overview', details: error.message });
    }
  });

  router.get('/user-clusters', async (_req, res) => {
    try {
      const interactions = await mongoService.getUserGameInteractions();
      const items = getUserClusterProfiles(interactions, 100);
      res.json({ ...items, dataSource: mongoService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load user clusters', details: error.message });
    }
  });

  router.get('/cluster-profile/:clusterId', async (req, res) => {
    try {
      const games = await mongoService.getGames({ limit: 500 });
      const interactions = await mongoService.getUserGameInteractions();
      const profile = getClusterProfile(req.params.clusterId, interactions, games);
      res.json({ ...profile, dataSource: mongoService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load cluster profile', details: error.message });
    }
  });

  router.get('/trending-games', async (_req, res) => {
    try {
      const games = await mongoService.getGames({ limit: 500 });
      const interactions = await mongoService.getUserGameInteractions();
      const items = getTrendingGames(interactions, games, 10);
      res.json({ items, dataSource: mongoService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load trending games', details: error.message });
    }
  });

  return router;
}

module.exports = { createAnalyticsRouter };

