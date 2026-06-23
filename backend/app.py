import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from models import db, SearchHistory, Review

load_dotenv()

app = Flask(__name__)
CORS(app, origins=os.getenv("ALLOWED_ORIGINS", "*").split(","))

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///movies.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

OMDB_API_KEY = os.getenv("OMDB_API_KEY")
TMDB_API_KEY = os.getenv("TMDB_API_KEY")
TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/original"

# Create tables
with app.app_context():
    db.create_all()

@app.route('/api/search', methods=['GET'])
def search_movie():
    title = request.args.get('q')
    if not title:
        return jsonify({"error": "No search query provided"}), 400

    # Log search history
    new_search = SearchHistory(query=title)
    db.session.add(new_search)
    db.session.commit()

    if not OMDB_API_KEY or OMDB_API_KEY == 'your_api_key_here':
        return jsonify({"error": "OMDb API key is not configured"}), 500

    # Call OMDb API
    # We use t= for exact title search, or s= for searching a list. The prompt says "search for a movie title and see IMDb rating..."
    # Usually `t=` is best to get full details of one movie, but `s=` returns a list. 
    # Let's use `t=` to get full details right away for simplicity, or we can use `s=` and then fetch details for the first one.
    # Let's use `t=` as the primary method.
    url = f"http://www.omdbapi.com/?t={title}&apikey={OMDB_API_KEY}"
    response = requests.get(url)
    
    if response.status_code != 200:
        return jsonify({"error": "Failed to fetch data from OMDb"}), 500
        
    data = response.json()
    
    if data.get("Response") == "False":
        return jsonify({"error": data.get("Error", "Movie not found")}), 404
        
    return jsonify(data)

@app.route('/api/history', methods=['GET'])
def get_history():
    history = db.session.query(SearchHistory).order_by(SearchHistory.timestamp.desc()).limit(20).all()
    return jsonify([h.to_dict() for h in history])

@app.route('/api/reviews/<movie_id>', methods=['GET'])
def get_reviews(movie_id):
    reviews = db.session.query(Review).filter_by(movie_id=movie_id).order_by(Review.timestamp.desc()).all()
    return jsonify([r.to_dict() for r in reviews])

@app.route('/api/reviews', methods=['POST'])
def add_review():
    data = request.json
    required_fields = ['movie_id', 'author', 'content', 'rating']
    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400
        
    try:
        rating = int(data['rating'])
        if rating < 1 or rating > 10:
            return jsonify({"error": "Rating must be between 1 and 10"}), 400
    except ValueError:
        return jsonify({"error": "Rating must be a number"}), 400

    new_review = Review(
        movie_id=data['movie_id'],
        author=data['author'],
        content=data['content'],
        rating=rating
    )
    
    db.session.add(new_review)
    db.session.commit()
    
    return jsonify(new_review.to_dict()), 201

@app.route('/api/watch-providers/<imdb_id>', methods=['GET'])
def get_watch_providers(imdb_id):
    country = request.args.get('country', 'IN')

    if not TMDB_API_KEY or TMDB_API_KEY == 'your_tmdb_api_key_here':
        return jsonify({"error": "TMDB API key is not configured"}), 500

    headers = {
        "Authorization": f"Bearer {TMDB_API_KEY}",
        "accept": "application/json"
    }

    # Step 1: Find the TMDB movie ID from the IMDb ID
    find_url = f"{TMDB_BASE_URL}/find/{imdb_id}?external_source=imdb_id"
    find_resp = requests.get(find_url, headers=headers)

    if find_resp.status_code != 200:
        return jsonify({"error": "Failed to look up movie on TMDB"}), 500

    find_data = find_resp.json()
    movie_results = find_data.get("movie_results", [])

    if not movie_results:
        return jsonify({"error": "Movie not found on TMDB"}), 404

    tmdb_id = movie_results[0]["id"]
    tmdb_title = movie_results[0].get("title", "")

    # Step 2: Get watch providers for this movie
    providers_url = f"{TMDB_BASE_URL}/movie/{tmdb_id}/watch/providers"
    prov_resp = requests.get(providers_url, headers=headers)

    if prov_resp.status_code != 200:
        return jsonify({"error": "Failed to fetch watch providers"}), 500

    prov_data = prov_resp.json()
    results = prov_data.get("results", {})
    country_data = results.get(country, {})

    # Build the response
    def format_providers(provider_list):
        return [{
            "provider_id": p.get("provider_id"),
            "provider_name": p.get("provider_name"),
            "logo_url": f"{TMDB_IMAGE_BASE}{p.get('logo_path')}" if p.get("logo_path") else None,
            "display_priority": p.get("display_priority")
        } for p in (provider_list or [])]

    response = {
        "tmdb_id": tmdb_id,
        "country": country,
        "link": country_data.get("link", f"https://www.themoviedb.org/movie/{tmdb_id}/watch"),
        "flatrate": format_providers(country_data.get("flatrate")),
        "rent": format_providers(country_data.get("rent")),
        "buy": format_providers(country_data.get("buy")),
        "free": format_providers(country_data.get("free")),
    }

    return jsonify(response)

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)
