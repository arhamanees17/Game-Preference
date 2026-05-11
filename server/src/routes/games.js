const express = require('express');

function createGamesRouter(mongoService) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      const games = await mongoService.getGames({
        query: req.query.query || '',
        genre: req.query.genre || null,
        maxPrice: req.query.maxPrice,
        limit: req.query.limit || 20,
      });

      res.json({
        items: games,
        count: games.length,
        dataSource: mongoService.getDataSourceLabel(),
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load games', details: error.message });
    }
  });

  router.get('/genres', async (_req, res) => {
    try {
      const genres = await mongoService.getAvailableGenres();
      res.json({ items: genres, dataSource: mongoService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load genres', details: error.message });
    }
  });

  router.get('/:gameId', async (req, res) => {
    try {
      const game = await mongoService.getGameById(req.params.gameId);
      if (!game) {
        return res.status(404).json({ error: 'Game not found' });
      }
      res.json({ item: game, dataSource: mongoService.getDataSourceLabel() });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load game', details: error.message });
    }
  });

  return router;
}

module.exports = { createGamesRouter };

