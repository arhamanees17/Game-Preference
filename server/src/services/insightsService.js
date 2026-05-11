function toId(value) {
  return String(value);
}

function buildUserProfiles(interactions) {
  const profiles = new Map();

  for (const interaction of interactions) {
    const userId = toId(interaction.user_id);
    const gameId = toId(interaction.game_id);
    if (!profiles.has(userId)) {
      profiles.set(userId, new Set());
    }
    profiles.get(userId).add(gameId);
  }

  return profiles;
}

function jaccardSimilarity(setA, setB) {
  if (!setA.size || !setB.size) return 0;

  let intersection = 0;
  for (const value of setA) {
    if (setB.has(value)) intersection += 1;
  }

  const union = new Set([...setA, ...setB]).size;
  return union ? intersection / union : 0;
}

function buildUserClusters(interactions, threshold = 0.4) {
  const profiles = buildUserProfiles(interactions);
  const users = Array.from(profiles.keys());
  const assignments = new Map();
  let clusterId = 0;

  for (const user of users) {
    if (assignments.has(user)) continue;

    const queue = [user];
    assignments.set(user, clusterId);

    while (queue.length) {
      const current = queue.shift();
      const currentProfile = profiles.get(current);

      for (const other of users) {
        if (assignments.has(other)) continue;
        const similarity = jaccardSimilarity(currentProfile, profiles.get(other));
        if (similarity >= threshold) {
          assignments.set(other, clusterId);
          queue.push(other);
        }
      }
    }

    clusterId += 1;
  }

  return Array.from(assignments.entries()).map(([user_id, cluster]) => ({
    user_id,
    cluster,
  }));
}

function getUserStats(interactions) {
  const stats = new Map();

  for (const interaction of interactions) {
    const userId = toId(interaction.user_id);
    if (!stats.has(userId)) {
      stats.set(userId, { game_count: 0, total_hours: 0 });
    }
    const row = stats.get(userId);
    row.game_count += 1;
    row.total_hours += Number(interaction.hours || 0);
  }

  return stats;
}

function getRecommendationsForUser(userId, interactions, games, topN = 5) {
  if (!interactions.length || !games.length) {
    return [];
  }

  const clusters = buildUserClusters(interactions);
  const targetCluster = clusters.find((row) => row.user_id === toId(userId));
  const playedByUser = new Set(
    interactions.filter((row) => toId(row.user_id) === toId(userId)).map((row) => toId(row.game_id))
  );

  const gameScores = new Map();
  const sameClusterUsers = targetCluster
    ? new Set(clusters.filter((row) => row.cluster === targetCluster.cluster).map((row) => row.user_id))
    : null;

  for (const interaction of interactions) {
    if (sameClusterUsers && !sameClusterUsers.has(toId(interaction.user_id))) {
      continue;
    }

    const gameId = toId(interaction.game_id);
    if (playedByUser.has(gameId)) continue;

    gameScores.set(gameId, (gameScores.get(gameId) || 0) + Number(interaction.hours || 0));
  }

  if (!gameScores.size) {
    for (const interaction of interactions) {
      const gameId = toId(interaction.game_id);
      if (playedByUser.has(gameId)) continue;
      gameScores.set(gameId, (gameScores.get(gameId) || 0) + Number(interaction.hours || 0));
    }
  }

  const gamesById = new Map(games.map((game) => [toId(game.game_id), game]));
  return Array.from(gameScores.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([gameId, score]) => {
      const game = gamesById.get(gameId) || {};
      return {
        game_id: game.game_id || gameId,
        title: game.title || 'Unknown',
        genre: game.genre || 'Unknown',
        price: Number(game.price || 0),
        rating: game.rating,
        score: Number(score.toFixed(2)),
        reason: targetCluster
          ? `Based on users in cluster ${targetCluster.cluster}`
          : 'Based on global popularity',
      };
    });
}

function getTrendingGames(interactions, games, topN = 10) {
  const totals = new Map();
  for (const interaction of interactions) {
    const gameId = toId(interaction.game_id);
    totals.set(gameId, (totals.get(gameId) || 0) + Number(interaction.hours || 0));
  }

  const gamesById = new Map(games.map((game) => [toId(game.game_id), game]));
  return Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([gameId, totalHours]) => {
      const game = gamesById.get(gameId) || {};
      return {
        game_id: game.game_id || gameId,
        title: game.title || 'Unknown',
        genre: game.genre || 'Unknown',
        total_playtime: Number(totalHours.toFixed(2)),
        trend_score: Number(((totalHours / Math.max(1, interactions.length)) * 100).toFixed(2)),
      };
    });
}

function getUserClusterProfiles(interactions, limit = 20) {
  const clusters = buildUserClusters(interactions);
  const stats = getUserStats(interactions);

  return {
    clusters: clusters.slice(0, limit).map((cluster) => {
      const row = stats.get(cluster.user_id) || { game_count: 0, total_hours: 0 };
      return {
        user_id: cluster.user_id,
        cluster: cluster.cluster,
        game_count: row.game_count,
        total_hours: Number(row.total_hours.toFixed(2)),
      };
    }),
    total_clusters: new Set(clusters.map((cluster) => cluster.cluster)).size,
  };
}

function getClusterProfile(clusterId, interactions, games) {
  const clusters = buildUserClusters(interactions);
  const memberIds = clusters.filter((cluster) => cluster.cluster === Number(clusterId)).map((cluster) => cluster.user_id);
  const clusterInteractions = interactions.filter((interaction) => memberIds.includes(toId(interaction.user_id)));

  const gameTotals = new Map();
  for (const interaction of clusterInteractions) {
    const gameId = toId(interaction.game_id);
    gameTotals.set(gameId, (gameTotals.get(gameId) || 0) + Number(interaction.hours || 0));
  }

  const gamesById = new Map(games.map((game) => [toId(game.game_id), game]));
  const topGames = Array.from(gameTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([gameId, totalHours]) => {
      const game = gamesById.get(gameId) || {};
      return {
        game_id: game.game_id || gameId,
        title: game.title || 'Unknown',
        genre: game.genre || 'Unknown',
        total_hours: Number(totalHours.toFixed(2)),
      };
    });

  return {
    cluster_id: Number(clusterId),
    member_count: memberIds.length,
    total_interactions: clusterInteractions.length,
    avg_playtime: clusterInteractions.length
      ? Number(
          (clusterInteractions.reduce((sum, interaction) => sum + Number(interaction.hours || 0), 0) /
            clusterInteractions.length).toFixed(2)
        )
      : 0,
    top_games: topGames,
  };
}

function getAnalyticsOverview(games, interactions, graphStats) {
  const uniqueUsers = new Set(interactions.map((interaction) => toId(interaction.user_id)));
  const totalHours = interactions.reduce((sum, interaction) => sum + Number(interaction.hours || 0), 0);
  const avgPlaytime = interactions.length ? totalHours / interactions.length : 0;
  const clusters = buildUserClusters(interactions);
  const trendingGames = getTrendingGames(interactions, games, 5);

  return {
    total_games: games.length,
    total_users: uniqueUsers.size,
    total_interactions: interactions.length,
    avg_playtime: Number(avgPlaytime.toFixed(2)),
    num_clusters: new Set(clusters.map((cluster) => cluster.cluster)).size,
    top_games: trendingGames,
    graph_density: Number(Number(graphStats?.density || 0).toFixed(4)),
    community_count: new Set(clusters.map((cluster) => cluster.cluster)).size,
  };
}

module.exports = {
  buildUserProfiles,
  buildUserClusters,
  getRecommendationsForUser,
  getTrendingGames,
  getUserClusterProfiles,
  getClusterProfile,
  getAnalyticsOverview,
};

