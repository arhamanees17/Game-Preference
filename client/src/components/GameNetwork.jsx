import { useRef, useState, useMemo } from 'react';
import ForceGraph3D from 'react-force-graph-3d';

const GENRE_COLORS = {
  FPS: '#ef4444',
  MOBA: '#8b5cf6',
  Simulation: '#10b981',
  RPG: '#f59e0b',
  Roguelike: '#ec4899',
  Strategy: '#3b82f6',
  Racing: '#06b6d4',
  Puzzle: '#eab308',
  Action: '#e11d48',
  Unknown: '#6b7280',
};

export default function GameNetwork({ nodes = [], edges = [] }) {
  const fgRef = useRef();
  const [selectedGame, setSelectedGame] = useState(null);
  const [hoveredGame, setHoveredGame] = useState(null);
  const [filterGenre, setFilterGenre] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [is3D, setIs3D] = useState(false);

  // Get unique genres
  const allGenres = useMemo(() => {
    const genres = [...new Set(nodes.map((n) => n.genre || 'Unknown'))];
    return ['All', ...genres.sort()];
  }, [nodes]);

  // Calculate node sizes based on connections
  const nodeConnections = {};
  edges.forEach((edge) => {
    nodeConnections[edge.source] = (nodeConnections[edge.source] || 0) + 1;
    nodeConnections[edge.target] = (nodeConnections[edge.target] || 0) + 1;
  });

  // Filter nodes and edges
  const filteredNodes = nodes.filter((node) => {
    const matchesGenre = filterGenre === 'All' || node.genre === filterGenre;
    const matchesSearch = searchTerm === '' || node.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGenre && matchesSearch;
  });

  const filteredNodeTitles = new Set(filteredNodes.map((n) => n.title));
  const filteredEdges = edges.filter((e) => filteredNodeTitles.has(e.source) && filteredNodeTitles.has(e.target));

  const graphData = {
    nodes: filteredNodes.map((node) => {
      const connections = nodeConnections[node.title] || 0;
      const isSearchMatch = searchTerm && node.title.toLowerCase().includes(searchTerm.toLowerCase());
      return {
        id: node.title,
        label: node.title,
        genre: node.genre || 'Unknown',
        val: Math.max(8, connections * 3.5 + 6),
        color: isSearchMatch ? '#fbbf24' : GENRE_COLORS[node.genre] || GENRE_COLORS.Unknown,
        fx: selectedGame === node.title ? 1 : undefined,
        fy: selectedGame === node.title ? 1 : undefined,
        fz: selectedGame === node.title ? 1 : undefined,
      };
    }),
    links: filteredEdges.map((edge) => ({
      source: edge.source,
      target: edge.target,
      value: Number(edge.weight || 1),
    })),
  };

  const handleNodeClick = (node) => {
    setSelectedGame(node.id === selectedGame ? null : node.id);
    if (fgRef.current && node.id !== selectedGame) {
      fgRef.current.centerAt(node.x, node.y, node.z, 400);
      fgRef.current.zoom(2, 400);
    }
  };

  const getGameInfo = (title) => {
    return nodes.find((n) => n.title === title);
  };

  const selectedGameInfo = selectedGame ? getGameInfo(selectedGame) : null;

  const Graph3D = () => (
    <ForceGraph3D
      ref={fgRef}
      graphData={graphData}
      nodeLabel={(node) => `${node.label} (${node.genre})`}
      nodeColor={(node) => node.color}
      nodeVal={(node) => node.val}
      nodeOpacity={0.9}
      linkColor={() => 'rgba(148, 163, 184, 0.15)'}
      linkWidth={(link) => Math.max(0.5, link.value * 1.2)}
      linkDirectionalParticles={1}
      linkDirectionalParticleSpeed={(link) => link.value * 0.003}
      onNodeClick={handleNodeClick}
      onNodeHover={(node) => setHoveredGame(node?.id || null)}
      linkCurvature={0.25}
      backgroundColor="rgba(11, 16, 32, 0.8)"
      enableNodeDrag={true}
      cooldownTicks={100}
      d3AlphaDecay={0.018}
      d3VelocityDecay={0.25}
    />
  );

  const Graph2D = () => {
    const Canvas2D = require('react-force-graph-2d').default;
    return (
      <Canvas2D
        ref={fgRef}
        graphData={graphData}
        nodeLabel={(node) => `${node.label} (${node.genre})`}
        nodeColor={(node) => node.color}
        nodeVal={(node) => node.val}
        linkColor={() => 'rgba(148, 163, 184, 0.2)'}
        linkWidth={(link) => Math.max(0.5, link.value * 1.5)}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={(link) => link.value * 0.005}
        onNodeClick={handleNodeClick}
        onNodeHover={(node) => setHoveredGame(node?.id || null)}
        cooldownTicks={100}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.3}
      />
    );
  };

  return (
    <div className="graph-container">
      <div className="graph-header">
        <div className="graph-title-section">
          <h3 className="graph-title">Game Network Graph</h3>
          <p className="graph-subtitle">{filteredNodes.length} games, {filteredEdges.length} connections</p>
        </div>
        <div className="graph-controls">
          <button className={`btn-mode ${is3D ? 'active' : ''}`} onClick={() => setIs3D(!is3D)}>
            {is3D ? '3D' : '2D'} Mode
          </button>
          {selectedGame && (
            <button className="btn-reset" onClick={() => setSelectedGame(null)}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="graph-filters">
        <div className="filter-item">
          <label>Genre Filter</label>
          <select value={filterGenre} onChange={(e) => setFilterGenre(e.target.value)}>
            {allGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-item">
          <label>Search Games</label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Counter, Elden, Portal..."
          />
        </div>
      </div>

      <div className="graph-wrapper">
        <div className="graph-canvas">{is3D ? <Graph3D /> : <Graph2D />}</div>

        <div className="graph-sidebar">
          <div className="graph-legend">
            <div className="legend-title">Genres</div>
            {Object.entries(GENRE_COLORS).map(([genre, color]) => (
              <div key={genre} className="legend-item">
                <div className="legend-color" style={{ backgroundColor: color }}></div>
                <span className="legend-label">{genre}</span>
              </div>
            ))}
          </div>

          {selectedGameInfo && (
            <div className="game-info-panel">
              <h4>{selectedGameInfo.title}</h4>
              <div className="info-detail">
                <label>Genre:</label>
                <span>{selectedGameInfo.genre}</span>
              </div>
              <div className="info-detail">
                <label>Price:</label>
                <span>${Number(selectedGameInfo.price || 0).toFixed(2)}</span>
              </div>
              {selectedGameInfo.rating && (
                <div className="info-detail">
                  <label>Rating:</label>
                  <span>{selectedGameInfo.rating}/10</span>
                </div>
              )}
              <div className="info-detail">
                <label>Connections:</label>
                <span>{nodeConnections[selectedGameInfo.title] || 0}</span>
              </div>
              {selectedGameInfo.description && (
                <div className="info-detail full-width">
                  <label>Description:</label>
                  <p className="description">{selectedGameInfo.description}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {hoveredGame && !selectedGame && (
        <div className="graph-tooltip">
          <strong>{hoveredGame}</strong>
          <p>Click to view details</p>
        </div>
      )}
    </div>
  );
}
