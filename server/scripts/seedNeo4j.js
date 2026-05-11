const path = require('path');
const neo4j = require('neo4j-driver');
const { SAMPLE_GAMES, SAMPLE_INTERACTIONS, SAMPLE_GRAPH_EDGES } = require('../data/sampleData');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function seedNeo4j() {
  const uri = process.env.NEO4J_URI || 'bolt://localhost:7687';
  const user = process.env.NEO4J_USER || 'neo4j';
  const password = process.env.NEO4J_PASSWORD || 'neo4j_password';

  const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));
  const session = driver.session();

  try {
    await session.run('MATCH (n) DETACH DELETE n');

    await session.run(
      `UNWIND $games AS game
       MERGE (g:Game {game_id: toString(game.game_id)})
       SET g.title = game.title,
           g.genre = game.genre,
           g.price = game.price,
           g.rating = game.rating,
           g.description = game.description`,
      { games: SAMPLE_GAMES }
    );

    await session.run(
      `UNWIND $games AS game
       MERGE (genre:Genre {name: game.genre})
       WITH game, genre
       MATCH (g:Game {game_id: toString(game.game_id)})
       MERGE (g)-[:BELONGS_TO_GENRE]->(genre)`,
      { games: SAMPLE_GAMES }
    );

    await session.run(
      `UNWIND $interactions AS interaction
       MERGE (user:User {user_id: toString(interaction.user_id)})
       WITH user, interaction
       MATCH (game:Game {game_id: toString(interaction.game_id)})
       MERGE (user)-[r:PLAYS]->(game)
       SET r.hours = interaction.hours,
           r.weight = interaction.hours / 10,
           r.last_played = date()`,
      { interactions: SAMPLE_INTERACTIONS }
    );

    await session.run(
      `UNWIND $edges AS edge
       MATCH (source:Game {title: edge.source})
       MATCH (target:Game {title: edge.target})
       MERGE (source)-[r:SIMILAR_TO]->(target)
       SET r.score = edge.weight`,
      { edges: SAMPLE_GRAPH_EDGES }
    );

    await session.run(
      `UNWIND $interactions AS interaction
       MATCH (user:User {user_id: toString(interaction.user_id)})
       MATCH (game:Game {game_id: toString(interaction.game_id)})
       WITH user, game, interaction
       WHERE interaction.hours >= 50
       MERGE (user)-[:LIKES]->(game)`,
      { interactions: SAMPLE_INTERACTIONS }
    );

    console.log(`Neo4j seeded: ${SAMPLE_GAMES.length} games, ${SAMPLE_INTERACTIONS.length} interactions, ${SAMPLE_GRAPH_EDGES.length} similarity links`);
  } finally {
    await session.close();
    await driver.close();
  }
}

seedNeo4j().catch((error) => {
  console.error('Neo4j seeding failed:', error);
  process.exit(1);
});

