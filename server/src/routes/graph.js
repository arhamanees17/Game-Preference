const express = require('express');
const { SAMPLE_GAMES } = require('../../data/sampleData');

function createGraphRouter(mongoService, neo4jService) {
  const router = express.Router();

  router.get('/network', async (req, res) => {
    try {
      const limit = Number(req.query.limit || 40);
      const network = await neo4jService.getNetwork(limit);
      const games = await mongoService.getGames({ limit: 500 });
      const gamesByTitle = new Map(games.map((game) => [String(game.title), game]));

      const nodes = network.nodes.map((node) => {
        const metadata = gamesByTitle.get(node.title) || SAMPLE_GAMES.find((game) => game.title === node.title) || {};
        return {
          ...node,
          genre: metadata.genre || node.genre || 'Unknown',
          game_id: metadata.game_id || node.game_id || node.title,
        };
      });

      res.json({
        nodes,
        edges: network.edges,
        dataSource: neo4jService.getDataSourceLabel(),
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load graph network', details: error.message });
    }
  });

  router.get('/pagerank', async (req, res) => {
    try {
      const topN = Number(req.query.topN || 10);
      const items = await neo4jService.getPageRank(topN);
      res.json({ items, dataSource: neo4jService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load PageRank data', details: error.message });
    }
  });

  router.get('/neighbors', async (req, res) => {
    try {
      const title = String(req.query.title || '');
      const depth = Number(req.query.depth || 1);
      const items = await neo4jService.getNeighbors(title, depth);
      res.json({ items, count: items.length, dataSource: neo4jService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load neighbors', details: error.message });
    }
  });

  router.get('/shortest-path', async (req, res) => {
    try {
      const source = String(req.query.source || '');
      const target = String(req.query.target || '');
      const items = await neo4jService.getShortestPath(source, target);
      res.json({ items, dataSource: neo4jService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load shortest path', details: error.message });
    }
  });

  router.get('/statistics', async (_req, res) => {
    try {
      const stats = await neo4jService.getStatistics();
      res.json({ stats, dataSource: neo4jService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load graph statistics', details: error.message });
    }
  });

  router.get('/clusters', async (_req, res) => {
    try {
      const items = await neo4jService.getClusters();
      res.json({ items, count: items.length, dataSource: neo4jService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load clusters', details: error.message });
    }
  });

  return router;
}

module.exports = { createGraphRouter };

