# API Documentation

This project now uses a **Node.js + Express** backend with **MongoDB** and **Neo4j**.

## Base URL

- Local backend: `http://localhost:4000`

## Health

### `GET /api/health`
Returns backend status and which data sources are active.

Example response:
```json
{
  "status": "ok",
  "mongo": "MongoDB",
  "neo4j": "Neo4j"
}
```

## Games

### `GET /api/games`
Query parameters:
- `query` - title search text
- `genre` - genre filter
- `maxPrice` - maximum price
- `limit` - number of results

### `GET /api/games/genres`
Returns the list of available genres.

### `GET /api/games/:gameId`
Returns a single game by id.

## Graph

### `GET /api/graph/network`
Query parameters:
- `limit` - maximum number of edges

### `GET /api/graph/pagerank`
Query parameters:
- `topN` - number of games to return

### `GET /api/graph/neighbors`
Query parameters:
- `title` - game title
- `depth` - graph depth

### `GET /api/graph/shortest-path`
Query parameters:
- `source` - source game title
- `target` - target game title

### `GET /api/graph/statistics`
Returns graph size, average degree, and density.

### `GET /api/graph/clusters`
Returns cluster-like groupings based on graph connectivity.

## Recommendations

### `GET /api/recommendations/:userId`
Query parameters:
- `topN` - number of recommendations

### `GET /api/recommendations/clusters`
Returns user cluster profiles.

### `GET /api/recommendations`
Returns popular fallback games.

## Analytics

### `GET /api/analytics/overview`
Returns the high-level dashboard summary.

### `GET /api/analytics/user-clusters`
Returns clustered user profiles with playtime stats.

### `GET /api/analytics/cluster-profile/:clusterId`
Returns top games and stats for a cluster.

### `GET /api/analytics/trending-games`
Returns the most played / trending games.

## Sample run commands

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
npm run dev:server
```

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
npm run dev:client
```
