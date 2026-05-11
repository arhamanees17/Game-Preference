const neo4j = require('neo4j-driver');
const { env } = require('../config/env');
const { SAMPLE_GRAPH_EDGES, SAMPLE_GAMES } = require('../../data/sampleData');

function buildAdjacency(edges) {
  const adjacency = new Map();

  for (const edge of edges) {
    if (!adjacency.has(edge.source)) adjacency.set(edge.source, []);
    if (!adjacency.has(edge.target)) adjacency.set(edge.target, []);

    adjacency.get(edge.source).push({ title: edge.target, weight: Number(edge.weight || 0.5) });
    adjacency.get(edge.target).push({ title: edge.source, weight: Number(edge.weight || 0.5) });
  }

  return adjacency;
}

function bfsPath(adjacency, source, target) {
  if (!adjacency.has(source) || !adjacency.has(target)) {
    return [];
  }

  const queue = [[source]];
  const visited = new Set([source]);

  while (queue.length) {
    const path = queue.shift();
    const current = path[path.length - 1];

    if (current === target) {
      return path;
    }

    const neighbors = adjacency.get(current) || [];
    for (const neighbor of neighbors) {
      if (visited.has(neighbor.title)) continue;
      visited.add(neighbor.title);
      queue.push([...path, neighbor.title]);
    }
  }

  return [];
}

class Neo4jService {
  constructor() {
    this.driver = null;
    this.useSampleData = false;
  }

  async connect() {
    try {
      this.driver = neo4j.driver(env.neo4jUri, neo4j.auth.basic(env.neo4jUser, env.neo4jPassword));
      await this.driver.verifyConnectivity();
      this.useSampleData = false;
    } catch (error) {
      this.driver = null;
      this.useSampleData = true;
      console.warn('[Neo4jService] Falling back to sample data:', error.message);
    }
  }

  getDataSourceLabel() {
    return this.useSampleData ? 'Sample Data' : 'Neo4j';
  }

  async getNetwork(limit = 40) {
    if (this.useSampleData || !this.driver) {
      return this.getSampleNetwork(limit);
    }

    const query = `
      MATCH (g1:Game)-[r:SIMILAR_TO]->(g2:Game)
      RETURN g1.title AS source, g2.title AS target, coalesce(r.score, 0.5) AS weight
      LIMIT $limit
    `;

    try {
      const session = this.driver.session();
      try {
        const result = await session.run(query, { limit: Number(limit) });
        const edges = result.records.map((record) => record.toObject());
        return this.toNetworkResponse(edges, edges.length ? edges : SAMPLE_GRAPH_EDGES.slice(0, limit));
      } finally {
        await session.close();
      }
    } catch (error) {
      return this.getSampleNetwork(limit);
    }
  }

  async getPageRank(topN = 10) {
    if (this.useSampleData || !this.driver) {
      return this.getSamplePageRank(topN);
    }

    const query = `
      MATCH (g:Game)
      OPTIONAL MATCH (g)-[r:SIMILAR_TO]-()
      WITH g, count(r) AS connected_games, avg(coalesce(r.score, 0.5)) AS avg_connection_weight
      RETURN coalesce(g.game_id, g.title) AS game_id,
             g.title AS title,
             g.genre AS genre,
             connected_games,
             coalesce(avg_connection_weight, 0) AS avg_connection_weight,
             (connected_games * coalesce(avg_connection_weight, 0)) * 100 AS pagerank_score
      ORDER BY pagerank_score DESC
      LIMIT $topN
    `;

    try {
      const session = this.driver.session();
      try {
        const result = await session.run(query, { topN: Number(topN) });
        return result.records.map((record) => {
          const row = record.toObject();
          return {
            game_id: row.game_id,
            title: row.title,
            genre: row.genre,
            influence_score: Number(row.pagerank_score || 0),
            pagerank: Number(row.pagerank_score || 0),
            connected_games: Number(row.connected_games || 0),
            avg_connection_weight: Number(row.avg_connection_weight || 0),
          };
        });
      } finally {
        await session.close();
      }
    } catch (error) {
      return this.getSamplePageRank(topN);
    }
  }

  async getNeighbors(title, depth = 1) {
    if (this.useSampleData || !this.driver) {
      return this.getSampleNeighbors(title, depth);
    }

    const safeDepth = Math.max(1, Math.min(3, Number(depth) || 1));
    const query = `
      MATCH p = (source:Game {title: $title})-[r:SIMILAR_TO*1..${safeDepth}]-(neighbor:Game)
      RETURN DISTINCT neighbor.title AS neighbor_title,
             neighbor.genre AS genre,
             reduce(total = 0.0, rel IN relationships(p) | total + coalesce(rel.score, 0.5)) / size(relationships(p)) AS avg_similarity
      ORDER BY avg_similarity DESC
      LIMIT 20
    `;

    try {
      const session = this.driver.session();
      try {
        const result = await session.run(query, { title });
        return result.records.map((record) => record.toObject());
      } finally {
        await session.close();
      }
    } catch (error) {
      return this.getSampleNeighbors(title, depth);
    }
  }

  async getShortestPath(source, target) {
    if (this.useSampleData || !this.driver) {
      return this.getSampleShortestPath(source, target);
    }

    const query = `
      MATCH p = shortestPath((source:Game {title: $source})-[*]-(target:Game {title: $target}))
      RETURN [n IN nodes(p) | n.title] AS path_nodes, length(p) AS path_length
      LIMIT 1
    `;

    try {
      const session = this.driver.session();
      try {
        const result = await session.run(query, { source, target });
        if (!result.records.length) {
          return [];
        }
        return result.records.map((record) => record.toObject());
      } finally {
        await session.close();
      }
    } catch (error) {
      return this.getSampleShortestPath(source, target);
    }
  }

  async getClusters() {
    if (this.useSampleData || !this.driver) {
      return this.getSampleClusters();
    }

    const query = `
      MATCH (g:Game)
      RETURN g.title AS title,
             g.genre AS genre,
             size((g)-[:SIMILAR_TO]-()) AS connectedness
      ORDER BY connectedness DESC
      LIMIT 50
    `;

    try {
      const session = this.driver.session();
      try {
        const result = await session.run(query);
        return result.records.map((record) => record.toObject());
      } finally {
        await session.close();
      }
    } catch (error) {
      return this.getSampleClusters();
    }
  }

  async getStatistics() {
    if (this.useSampleData || !this.driver) {
      return this.getSampleStatistics();
    }

    try {
      const session = this.driver.session();
      try {
        const nodeCountResult = await session.run('MATCH (n:Game) RETURN count(n) AS count');
        const edgeCountResult = await session.run('MATCH ()-[r:SIMILAR_TO]-() RETURN count(r) AS count');
        const degreeResult = await session.run(`
          MATCH (g:Game)
          RETURN avg(size((g)-[:SIMILAR_TO]-()) * 2) AS avg_degree
        `);

        const nodeCount = Number(nodeCountResult.records[0]?.get('count') || 0);
        const edgeCount = Number(edgeCountResult.records[0]?.get('count') || 0);
        const avgDegree = Number(degreeResult.records[0]?.get('avg_degree') || 0);
        const maxEdges = nodeCount > 1 ? (nodeCount * (nodeCount - 1)) / 2 : 0;

        return {
          node_count: nodeCount,
          edge_count: edgeCount,
          avg_degree: Number(avgDegree.toFixed(2)),
          density: maxEdges ? Number((edgeCount / maxEdges).toFixed(4)) : 0,
        };
      } finally {
        await session.close();
      }
    } catch (error) {
      return this.getSampleStatistics();
    }
  }

  toNetworkResponse(edges, sourceEdges) {
    const uniqueTitles = new Set();
    for (const edge of sourceEdges) {
      uniqueTitles.add(edge.source);
      uniqueTitles.add(edge.target);
    }

    const gamesByTitle = new Map(SAMPLE_GAMES.map((game) => [game.title, game]));
    const nodes = Array.from(uniqueTitles).map((title) => {
      const game = gamesByTitle.get(title) || {};
      return {
        title,
        genre: game.genre || 'Unknown',
        players: game.rating ? Math.round(game.rating * 10) : 0,
      };
    });

    return { nodes, edges: sourceEdges };
  }

  getSampleNetwork(limit) {
    return this.toNetworkResponse(SAMPLE_GRAPH_EDGES.slice(0, limit), SAMPLE_GRAPH_EDGES.slice(0, limit));
  }

  getSamplePageRank(topN) {
    const scores = new Map();
    for (const edge of SAMPLE_GRAPH_EDGES) {
      scores.set(edge.source, (scores.get(edge.source) || 0) + Number(edge.weight || 0.5));
      scores.set(edge.target, (scores.get(edge.target) || 0) + Number(edge.weight || 0.5));
    }

    const gamesByTitle = new Map(SAMPLE_GAMES.map((game) => [game.title, game]));
    return Array.from(scores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([title, score]) => {
        const game = gamesByTitle.get(title) || {};
        return {
          game_id: game.game_id || title,
          title,
          genre: game.genre || 'Unknown',
          influence_score: Number((score * 100).toFixed(2)),
          pagerank: Number((score * 100).toFixed(2)),
          connected_games: SAMPLE_GRAPH_EDGES.filter((edge) => edge.source === title || edge.target === title).length,
          avg_connection_weight: Number(
            (
              SAMPLE_GRAPH_EDGES
                .filter((edge) => edge.source === title || edge.target === title)
                .reduce((sum, edge) => sum + Number(edge.weight || 0.5), 0) /
              Math.max(1, SAMPLE_GRAPH_EDGES.filter((edge) => edge.source === title || edge.target === title).length)
            ).toFixed(2)
          ),
        };
      });
  }

  getSampleNeighbors(title, depth) {
    const adjacency = buildAdjacency(SAMPLE_GRAPH_EDGES);
    const visited = new Set([title]);
    const queue = [{ node: title, level: 0 }];
    const neighbors = [];

    while (queue.length) {
      const current = queue.shift();
      if (current.level >= depth) continue;

      for (const neighbor of adjacency.get(current.node) || []) {
        if (visited.has(neighbor.title)) continue;
        visited.add(neighbor.title);
        neighbors.push({
          neighbor_title: neighbor.title,
          genre: SAMPLE_GAMES.find((game) => game.title === neighbor.title)?.genre || 'Unknown',
          avg_similarity: Number(neighbor.weight.toFixed(2)),
        });
        queue.push({ node: neighbor.title, level: current.level + 1 });
      }
    }

    return neighbors.slice(0, 20);
  }

  getSampleShortestPath(source, target) {
    const adjacency = buildAdjacency(SAMPLE_GRAPH_EDGES);
    const path = bfsPath(adjacency, source, target);
    if (!path.length) {
      return [];
    }
    return [{ path_nodes: path, path_length: Math.max(0, path.length - 1) }];
  }

  getSampleClusters() {
    const adjacency = buildAdjacency(SAMPLE_GRAPH_EDGES);
    const visited = new Set();
    const clusters = [];
    let clusterId = 0;

    for (const game of SAMPLE_GAMES) {
      if (visited.has(game.title)) continue;

      const stack = [game.title];
      const members = [];
      visited.add(game.title);

      while (stack.length) {
        const current = stack.pop();
        members.push(current);
        for (const neighbor of adjacency.get(current) || []) {
          if (!visited.has(neighbor.title)) {
            visited.add(neighbor.title);
            stack.push(neighbor.title);
          }
        }
      }

      clusters.push({
        cluster_id: clusterId,
        title: members[0],
        genre: SAMPLE_GAMES.find((item) => item.title === members[0])?.genre || 'Unknown',
        connectedness: members.length,
        members,
      });

      clusterId += 1;
    }

    return clusters;
  }

  getSampleStatistics() {
    const uniqueGames = new Set();
    for (const edge of SAMPLE_GRAPH_EDGES) {
      uniqueGames.add(edge.source);
      uniqueGames.add(edge.target);
    }

    const nodeCount = uniqueGames.size;
    const edgeCount = SAMPLE_GRAPH_EDGES.length;
    const maxEdges = nodeCount > 1 ? (nodeCount * (nodeCount - 1)) / 2 : 0;

    return {
      node_count: nodeCount,
      edge_count: edgeCount,
      avg_degree: 2,
      density: maxEdges ? Number((edgeCount / maxEdges).toFixed(4)) : 0,
    };
  }
}

module.exports = { Neo4jService };

