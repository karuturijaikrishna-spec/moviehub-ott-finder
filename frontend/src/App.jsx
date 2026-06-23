import { useState, useEffect } from 'react';
import axios from 'axios';
import { Film } from 'lucide-react';
import SearchBar from './components/SearchBar';
import MovieCard from './components/MovieCard';
import SearchHistoryList from './components/SearchHistoryList';
import './index.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

function App() {
  const [movie, setMovie] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/history`);
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  const handleSearch = async (query) => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError(null);
    setMovie(null);
    
    try {
      const res = await axios.get(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`);
      setMovie(res.data);
      fetchHistory(); // Refresh history after search
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while fetching movie data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container animate-fade-in">
      <header className="header">
        <h1>CineSearch</h1>
        <p>Discover movies, ratings, and reviews in one place.</p>
      </header>

      <SearchBar onSearch={handleSearch} loading={loading} />

      {error && <div className="error-message">{error}</div>}

      <div className="content-grid">
        <main className="main-content">
          {loading ? (
            <div className="loader-container">
              <div className="loader"></div>
            </div>
          ) : movie ? (
            <MovieCard movie={movie} apiBaseUrl={API_BASE_URL} />
          ) : (
            <div className="glass-panel empty-state">
              <Film size={64} />
              <h2>No movie selected</h2>
              <p>Search for a title above to see details and reviews.</p>
            </div>
          )}
        </main>

        <aside className="sidebar">
          <SearchHistoryList history={history} onSelect={handleSearch} />
        </aside>
      </div>
    </div>
  );
}

export default App;
