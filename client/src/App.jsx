import { useEffect, useMemo, useState } from 'react';
import GameNetwork from './components/GameNetwork';
import StatCard from './components/StatCard';
import { getGames, getGenres, getGraphNetwork, getHealth, getOverview, getRecommendations } from './services/api';

const defaultFilters = {
  query: '',
  genre: 'All',
  maxPrice: '',
};

export default function App() {
  const [filters, setFilters] = useState(defaultFilters);
  const [userId, setUserId] = useState('u1');
  const [games, setGames] = useState([]);
  const [genres, setGenres] = useState(['All']);
  const [overview, setOverview] = useState(null);
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [recommendations, setRecommendations] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const stats = useMemo(() => {
    if (!overview) {
      return [];
    }

    return [
      { label: 'Games', value: overview.total_games ?? 0, hint: 'MongoDB metadata' },
      { label: 'Users', value: overview.total_users ?? 0, hint: 'Steam interactions' },
      { label: 'Clusters', value: overview.num_clusters ?? 0, hint: 'User communities' },
      { label: 'Avg Playtime', value: `${overview.avg_playtime ?? 0} hrs`, hint: 'Per interaction' },
    ];
  }, [overview]);

  async function loadGames(currentFilters = filters) {
    const response = await getGames({
      query: currentFilters.query,
      genre: currentFilters.genre,
      maxPrice: currentFilters.maxPrice,
      limit: 24,
    });
    setGames(response.items || []);
  }

  async function loadRecommendations(targetUser = userId) {
    const response = await getRecommendations(targetUser, 5);
    setRecommendations(response.items || []);
  }

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        setLoading(true);
        setError('');

        const [healthResponse, genreResponse, overviewResponse, graphResponse] = await Promise.all([
          getHealth(),
          getGenres(),
          getOverview(),
          getGraphNetwork(40),
        ]);

        if (!active) return;

        setHealth(healthResponse);
        setGenres(genreResponse.items || ['All']);
        setOverview(overviewResponse);
        setGraph(graphResponse);
        await loadGames();
        await loadRecommendations();
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialData();

    return () => {
      active = false;
    };
  }, []);

  async function handleGameSearch(event) {
    event.preventDefault();
    try {
      setLoading(true);
      setError('');
      await loadGames(filters);
    } catch (err) {
      setError(err.message || 'Failed to search games');
    } finally {
      setLoading(false);
    }
  }

  async function handleRecommendations(event) {
    event.preventDefault();
    try {
      setLoading(true);
      setError('');
      await loadRecommendations(userId);
    } catch (err) {
      setError(err.message || 'Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Game Preference Network</p>
          <h1>Steam discovery dashboard built with React, Node.js, MongoDB, and Neo4j</h1>
          <p className="hero-copy">
            Search games, inspect the player network, view user clusters, and explore recommendation signals in one place.
          </p>
        </div>
        <div className="hero-badge">
          <span>Data source</span>
          <strong>{health ? `${health.mongo} + ${health.neo4j}` : 'Loading...'}</strong>
        </div>
      </header>

      <section className="stats-grid">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="controls-grid">
        <form className="panel controls-panel" onSubmit={handleGameSearch}>
          <div className="section-title">Game Search</div>
          <div className="field-grid">
            <label>
              Search title
              <input
                value={filters.query}
                onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
                placeholder="Counter, Elden, Portal..."
              />
            </label>
            <label>
              Genre
              <select
                value={filters.genre}
                onChange={(event) => setFilters((current) => ({ ...current, genre: event.target.value }))}
              >
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Max price
              <input
                type="number"
                min="0"
                step="0.01"
                value={filters.maxPrice}
                onChange={(event) => setFilters((current) => ({ ...current, maxPrice: event.target.value }))}
                placeholder="59.99"
              />
            </label>
          </div>
          <button type="submit" className="button-primary">Search Games</button>
        </form>

        <form className="panel controls-panel" onSubmit={handleRecommendations}>
          <div className="section-title">User Recommendations</div>
          <label>
            Steam user id
            <input value={userId} onChange={(event) => setUserId(event.target.value)} placeholder="u1" />
          </label>
          <button type="submit" className="button-primary">Load Recommendations</button>
        </form>
      </section>

      {error ? <div className="error-box">{error}</div> : null}
      {loading ? <div className="loading-box">Loading dashboard data...</div> : null}

      <section className="main-grid">
        <div className="panel">
          <div className="section-title">Search Results</div>
          <div className="card-list">
            {games.map((game) => (
              <article key={game.game_id} className="card">
                <h3>{game.title}</h3>
                <p>{game.genre}</p>
                <div className="card-meta">
                  <span>${Number(game.price || 0).toFixed(2)}</span>
                  <span>Rating {game.rating ?? 'N/A'}</span>
                </div>
                {game.description ? <p className="card-description">{game.description}</p> : null}
              </article>
            ))}
            {!games.length ? <p className="empty-state">No games found. Try a different filter.</p> : null}
          </div>
        </div>

        <div className="panel">
          <div className="section-title">Recommendations for {userId}</div>
          <div className="card-list">
            {recommendations.map((game) => (
              <article key={game.game_id} className="card recommendation-card">
                <h3>{game.title}</h3>
                <p>{game.genre}</p>
                <div className="card-meta">
                  <span>Score {game.score}</span>
                  <span>${Number(game.price || 0).toFixed(2)}</span>
                </div>
                <p className="card-description">{game.reason}</p>
              </article>
            ))}
            {!recommendations.length ? <p className="empty-state">No recommendations available.</p> : null}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-title">User-Game Network</div>
        <GameNetwork nodes={graph.nodes || []} edges={graph.edges || []} />
      </section>

      <footer className="footer-note">
        <span>Build status:</span> {health ? 'API connected' : 'Waiting for backend'}
      </footer>
    </div>
  );
}

