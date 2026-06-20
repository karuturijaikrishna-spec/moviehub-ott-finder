import { useState, useEffect } from 'react';
import axios from 'axios';
import { Star } from 'lucide-react';

const ReviewsSection = ({ movieId, apiBaseUrl }) => {
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ author: '', content: '', rating: 10 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (movieId) {
      fetchReviews();
    }
  }, [movieId]);

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`${apiBaseUrl}/reviews/${movieId}`);
      setReviews(res.data);
    } catch (err) {
      console.error('Failed to fetch reviews', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newReview.author || !newReview.content) return;

    setLoading(true);
    try {
      const res = await axios.post(`${apiBaseUrl}/reviews`, {
        movie_id: movieId,
        ...newReview
      });
      setReviews([res.data, ...reviews]);
      setNewReview({ author: '', content: '', rating: 10 });
    } catch (err) {
      console.error('Failed to post review', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reviews-section">
      <h3>User Reviews</h3>
      
      <form className="review-form" onSubmit={handleSubmit}>
        <div className="input-group">
          <input
            type="text"
            className="form-input"
            placeholder="Your Name"
            value={newReview.author}
            onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
            required
          />
          <input
            type="number"
            className="form-input"
            min="1"
            max="10"
            placeholder="Rating (1-10)"
            value={newReview.rating}
            onChange={(e) => setNewReview({ ...newReview, rating: e.target.value })}
            required
            style={{maxWidth: '150px'}}
          />
        </div>
        <textarea
          className="form-input"
          placeholder="Write your review here..."
          value={newReview.content}
          onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
          required
        ></textarea>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>

      <div className="review-list">
        {reviews.length === 0 ? (
          <p style={{color: 'var(--text-secondary)'}}>No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="review-item animate-fade-in">
              <div className="review-header">
                <span className="review-author">{review.author}</span>
                <span className="review-rating"><Star size={14} fill="#f5c518"/> {review.rating}/10</span>
              </div>
              <p className="review-content">{review.content}</p>
              <div className="review-date">
                {new Date(review.timestamp).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewsSection;
