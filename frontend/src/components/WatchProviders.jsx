import { useState, useEffect } from 'react';
import axios from 'axios';
import { Tv, ShoppingCart, CreditCard, ExternalLink, Globe, AlertCircle, Zap, Play } from 'lucide-react';

const COUNTRIES = [
  { code: 'IN', name: 'India' },
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'JP', name: 'Japan' },
  { code: 'BR', name: 'Brazil' },
  { code: 'KR', name: 'South Korea' },
];

// ── Antigravity Prompt ────────────────────────────────────────────────────────
const AvailabilityPrompt = ({ providers }) => {
  const categories = [
    {
      key: 'flatrate',
      label: 'Stream',
      icon: <Play size={13} />,
      className: 'ag-badge ag-badge--stream',
    },
    {
      key: 'free',
      label: 'Free',
      icon: <Tv size={13} />,
      className: 'ag-badge ag-badge--free',
    },
    {
      key: 'rent',
      label: 'Rent',
      icon: <CreditCard size={13} />,
      className: 'ag-badge ag-badge--rent',
    },
    {
      key: 'buy',
      label: 'Buy',
      icon: <ShoppingCart size={13} />,
      className: 'ag-badge ag-badge--buy',
    },
  ];

  const activeCategories = categories.filter(
    (c) => providers[c.key] && providers[c.key].length > 0
  );

  if (activeCategories.length === 0) return null;

  return (
    <div className="ag-prompt animate-fade-in">
      <div className="ag-prompt-header">
        <Zap size={16} className="ag-zap" />
        <span className="ag-prompt-title">Available Now</span>
        <a
          href={providers.link}
          target="_blank"
          rel="noopener noreferrer"
          className="ag-watch-btn"
        >
          <Play size={12} />
          Watch Now
        </a>
      </div>

      <div className="ag-categories">
        {activeCategories.map((cat) => (
          <div key={cat.key} className="ag-category-row">
            <span className={cat.className}>
              {cat.icon}
              {cat.label}
            </span>
            <div className="ag-pills">
              {providers[cat.key].slice(0, 6).map((p) => (
                <a
                  key={p.provider_id}
                  href={providers.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ag-pill"
                  title={`${cat.label} on ${p.provider_name}`}
                >
                  {p.logo_url ? (
                    <img
                      src={p.logo_url}
                      alt={p.provider_name}
                      className="ag-pill-logo"
                      loading="lazy"
                    />
                  ) : (
                    <div className="ag-pill-logo ag-pill-logo--placeholder">
                      <Tv size={14} />
                    </div>
                  )}
                  <span className="ag-pill-name">{p.provider_name}</span>
                </a>
              ))}
              {providers[cat.key].length > 6 && (
                <span className="ag-pill ag-pill--more">
                  +{providers[cat.key].length - 6} more
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
// ─────────────────────────────────────────────────────────────────────────────

const WatchProviders = ({ imdbId, apiBaseUrl }) => {
  const [providers, setProviders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [country, setCountry] = useState('IN');

  useEffect(() => {
    if (imdbId) {
      fetchProviders();
    }
  }, [imdbId, country]);

  const fetchProviders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${apiBaseUrl}/watch-providers/${imdbId}?country=${country}`);
      setProviders(res.data);
    } catch (err) {
      if (err.response?.status === 500 && err.response?.data?.error?.includes('TMDB')) {
        setError('TMDB API key is not configured. Add it in the backend .env file.');
      } else {
        setError(err.response?.data?.error || 'Failed to fetch streaming data.');
      }
    } finally {
      setLoading(false);
    }
  };

  const hasAnyProviders = providers && (
    providers.flatrate?.length > 0 ||
    providers.rent?.length > 0 ||
    providers.buy?.length > 0 ||
    providers.free?.length > 0
  );

  const renderCategory = (title, icon, providerList, link) => {
    if (!providerList || providerList.length === 0) return null;

    return (
      <div className="watch-category">
        <h4 className="watch-category-title">
          {icon}
          {title}
        </h4>
        <div className="provider-grid">
          {providerList.map((provider) => (
            <a
              key={provider.provider_id}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="provider-card"
              title={`Watch on ${provider.provider_name}`}
            >
              {provider.logo_url ? (
                <img
                  src={provider.logo_url}
                  alt={provider.provider_name}
                  className="provider-logo"
                  loading="lazy"
                />
              ) : (
                <div className="provider-logo-placeholder">
                  <Tv size={20} />
                </div>
              )}
              <span className="provider-name">{provider.provider_name}</span>
              <span className="watch-btn">
                <ExternalLink size={12} />
                Open
              </span>
            </a>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="watch-providers-section">
      <div className="watch-providers-header">
        <h3>
          <Tv size={20} />
          Where to Watch
        </h3>
        <div className="country-select-wrapper">
          <Globe size={14} />
          <select
            className="country-select"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loader-container" style={{ padding: '24px' }}>
          <div className="loader"></div>
        </div>
      ) : error ? (
        <div className="watch-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      ) : !hasAnyProviders ? (
        <div className="watch-empty">
          <Tv size={32} />
          <p>Currently unavailable on major platforms.</p>
          <span>Try selecting a different country above.</span>
        </div>
      ) : (
        <>
          {/* ── Antigravity Prompt ── */}
          <AvailabilityPrompt providers={providers} />

          {/* ── Full Provider Grid ── */}
          <div className="watch-providers-content">
            {renderCategory('Stream', <Tv size={16} />, providers.flatrate, providers.link)}
            {renderCategory('Free', <Tv size={16} />, providers.free, providers.link)}
            {renderCategory('Rent', <CreditCard size={16} />, providers.rent, providers.link)}
            {renderCategory('Buy', <ShoppingCart size={16} />, providers.buy, providers.link)}

            <p className="tmdb-attribution">
              Streaming data provided by{' '}
              <a href="https://www.justwatch.com" target="_blank" rel="noopener noreferrer">JustWatch</a>
              {' '}via{' '}
              <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a>
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default WatchProviders;
