import { Star, Ticket, Clock, Calendar } from 'lucide-react';
import ReviewsSection from './ReviewsSection';
import WatchProviders from './WatchProviders';

const MovieCard = ({ movie, apiBaseUrl }) => {
  const getRatingBadgeClass = (source) => {
    if (source.includes('Internet Movie Database')) return 'imdb';
    if (source.includes('Rotten Tomatoes')) return 'rotten';
    if (source.includes('Metacritic')) return 'metacritic';
    return '';
  };

  return (
    <div className="glass-panel animate-fade-in">
      <div className="movie-card">
        <div className="movie-poster-wrapper">
          <img 
            src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'} 
            alt={`${movie.Title} Poster`} 
            className="movie-poster"
          />
        </div>
        <div className="movie-info">
          <h2 className="movie-title">{movie.Title}</h2>
          
          <div className="movie-meta">
            <span><Calendar size={16} /> {movie.Year}</span>
            <span><Clock size={16} /> {movie.Runtime}</span>
            <span>{movie.Rated}</span>
            <span>{movie.Genre}</span>
          </div>

          <div className="ratings-container">
            {movie.Ratings && movie.Ratings.map((rating, idx) => (
              <div key={idx} className={`rating-badge ${getRatingBadgeClass(rating.Source)}`}>
                <Star size={16} />
                <span>{rating.Source === 'Internet Movie Database' ? 'IMDb' : rating.Source}: {rating.Value}</span>
              </div>
            ))}
          </div>

          <p className="movie-plot">{movie.Plot}</p>

          <div className="movie-details-grid">
            <div className="detail-item">
              <h4>Director</h4>
              <p>{movie.Director}</p>
            </div>
            <div className="detail-item">
              <h4>Cast</h4>
              <p>{movie.Actors}</p>
            </div>
            <div className="detail-item">
              <h4>Box Office</h4>
              <p><Ticket size={14} style={{display:'inline', marginRight:'4px'}}/>{movie.BoxOffice || 'N/A'}</p>
            </div>
            <div className="detail-item">
              <h4>Awards</h4>
              <p>{movie.Awards}</p>
            </div>
          </div>
        </div>
      </div>
      
      <WatchProviders imdbId={movie.imdbID} apiBaseUrl={apiBaseUrl} />

      <ReviewsSection movieId={movie.imdbID} apiBaseUrl={apiBaseUrl} />
    </div>
  );
};

export default MovieCard;
