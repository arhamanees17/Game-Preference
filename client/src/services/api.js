const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }
  return response.json();
}

export function getHealth() {
  return request('/api/health');
}

export function getOverview() {
  return request('/api/analytics/overview');
}

export function getTrendingGames() {
  return request('/api/analytics/trending-games');
}

export function getGames(params = {}) {
  const query = new URLSearchParams();
  if (params.query) query.set('query', params.query);
  if (params.genre && params.genre !== 'All') query.set('genre', params.genre);
  if (params.maxPrice !== undefined && params.maxPrice !== null && params.maxPrice !== '') query.set('maxPrice', params.maxPrice);
  if (params.limit) query.set('limit', params.limit);
  return request(`/api/games?${query.toString()}`);
}

export function getGenres() {
  return request('/api/games/genres');
}

export function getGraphNetwork(limit = 40) {
  return request(`/api/graph/network?limit=${limit}`);
}

export function getGraphStatistics() {
  return request('/api/graph/statistics');
}

export function getRecommendations(userId, topN = 5) {
  return request(`/api/recommendations/${encodeURIComponent(userId)}?topN=${topN}`);
}

