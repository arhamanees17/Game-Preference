const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const { MongoService } = require('./services/mongoService');
const { Neo4jService } = require('./services/neo4jService');
const { createGamesRouter } = require('./routes/games');
const { createGraphRouter } = require('./routes/graph');
const { createRecommendationsRouter } = require('./routes/recommendations');
const { createAnalyticsRouter } = require('./routes/analytics');

async function bootstrap() {
  const mongoService = new MongoService();
  const neo4jService = new Neo4jService();

  await mongoService.connect();
  await neo4jService.connect();

  const app = express();
  app.use(cors({ origin: [env.clientUrl, 'http://localhost:5173'], credentials: true }));
  app.use(express.json());

  app.get('/', (_req, res) => {
    res.json({
      message: 'Game Preference Network API',
      stack: 'React + Node.js + MongoDB + Neo4j',
      endpoints: {
        games: '/api/games',
        graph: '/api/graph',
        recommendations: '/api/recommendations',
        analytics: '/api/analytics',
      },
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', mongo: mongoService.getDataSourceLabel(), neo4j: neo4jService.getDataSourceLabel() });
  });

  app.use('/api/games', createGamesRouter(mongoService));
  app.use('/api/graph', createGraphRouter(mongoService, neo4jService));
  app.use('/api/recommendations', createRecommendationsRouter(mongoService));
  app.use('/api/analytics', createAnalyticsRouter(mongoService, neo4jService));

  const server = app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`);
    console.log(`Fallback data mode will be used automatically if databases are unavailable.`);
  });

  const shutdown = async () => {
    console.log('Shutting down server...');
    server.close(async () => {
      if (mongoService.client) {
        await mongoService.client.close().catch(() => {});
      }
      if (neo4jService.driver) {
        await neo4jService.driver.close().catch(() => {});
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

