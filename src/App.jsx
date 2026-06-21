import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css'
import { useState, useEffect } from 'react'
import spinnerGif from "./assets/loading-spinner.gif";

function App() {
  const API_KEY = "3a8afa4e";
  const BASE_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;
  const [searchTerm, setSearchTerm] = useState("");
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [popularMovies, setPopularMovies] = useState([]);
  const [error, setError] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const [favoritesMovies, setFavoritesMovies] = useState(() => {
    const saved = localStorage.getItem("favorites");

    return saved ? JSON.parse(saved) : [];
  });
  const movies = [
    "Inception",
    "The Dark Knight",
    "Interstellar",
    "Avatar",
    "Titanic",
    "Joker"
  ];


  const addToFavorites = () => {
    console.log("clicked");
    const alreadyExists = favoritesMovies.some(
      (favMovie) => favMovie.imdbID === movie.imdbID
    );
    if (alreadyExists) {
      return;
    }
    setFavoritesMovies([
      ...favoritesMovies,
      movie
    ])
  }


  const fetchMovie = async (searchTerm) => {
    try {
      setLoading(true);

      const response = await fetch(
        `${BASE_URL}&t=${searchTerm}`
      );

      const data = await response.json();
      console.log(data);

      if (data.Response === "False") {
        setError(data.Error);
        setMovie(null);
        return;
      }

      setError("");
      setMovie(data);

    } catch (error) {
      console.log(error);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const fetchPopularMovie = async (movieName) => {
    const response = await fetch(`${BASE_URL}&t=${movieName}`);
    const data = await response.json();

    return data;
  };

  const fetchPopularMovies = async () => {
    const moviePromises = movies.map((movie) =>
      fetchPopularMovie(movie)
    );

    const moviesData = await Promise.all(moviePromises);

    setPopularMovies(moviesData);

  };
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") !== "light";
  });

  const removeFavorites = (id) => {
    const newFavorites = favoritesMovies.filter(
      (movie) => movie.imdbID !== id
    );
    setFavoritesMovies(newFavorites);

  }
  const isFavorite = favoritesMovies.some(
  (favMovie) => favMovie.imdbID === movie?.imdbID
);

  useEffect(() => {
    localStorage.setItem(
      "theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  useEffect(() => {

    fetchMovie('Inception');
    fetchPopularMovies();

  }, []);
  useEffect(() => {
    localStorage.setItem(
      "favorites",
      JSON.stringify(favoritesMovies)
    )
  }, [favoritesMovies])




  return (
    <>
      <div
        className={
          darkMode
            ? "container"
            : "container light-mode"
        }
      >
        <header>
          <div className="navbar">
            <div className="movieSearch">
              <i className="fa-solid fa-film"></i>
              <h3>MovieSearch</h3>
            </div>
            <div className="favorites">
              <button
                id="dark-light-mode"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? (
                  <i className="fa-solid fa-sun"></i>
                ) : (
                  <i className="fa-solid fa-moon"></i>
                )}
              </button>
              <button id="fav-btn"
                onClick={() => setShowFavorites(true)}
              >
                <i className="fa-regular fa-heart"></i>
                Favorite
              </button>
            </div>
          </div>
        </header>
        <main>
          <div className="heading1">
            <h1>Find Your Next Movie</h1>
            <p>Search for any movie and discover details, rating, and more.</p>
          </div>
          <div className="search-bar">

            <div className="search-box">
              <i className="fa-solid fa-magnifying-glass"></i>

              <input
                id="search-input"
                type="text"
                placeholder="Search for a movie..."
                autoComplete="off"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    fetchMovie(searchTerm);
                  }
                }}
              />
            </div>

            <button id="search-btn"
              onClick={() => fetchMovie(searchTerm)}
            >Search</button>

          </div>

          {loading && (
            <div className="loading">
              <img src={spinnerGif} alt="Loading..." />
            </div>
          )}
          {error && (
            <h2 className="error-message">
              {error}
            </h2>
          )}
          {movie && (
            <div className="movie-info-bar">
              <div className="movie-img">
                <img id="movie-poster" src={movie.Poster} alt={movie.Title} />
              </div>
              <div className="movie-info">
                <h2 id="Movie-Name">
                  {movie.Title}
                </h2>
                <div className="rating">
                  <span id="Year">
                    {movie.Year}
                  </span>
                  <span id="movie-rated">
                    {movie.Rated}
                  </span>
                  <span>
                    <i className="fa-solid fa-star" />
                    <span id="movie-rating">
                      {movie.imdbRating}/10
                    </span>
                  </span>
                </div>
                <p><span className="label">Plot</span></p>
                <p id="plot-info">{movie.Plot}</p>
                <p >
                  <span className="label">Director:</span>
                  <span id="Director">{movie.Director}</span>
                </p>
                <p >
                  <span className="label">Genre:</span>
                  <span id="Genre">{movie.Genre}</span>
                </p>
                <p >
                  <span className="label">Runtime:</span>
                  <span id="Runtime">{movie.Runtime}</span>
                </p>
                <p >
                  <span className="label">Actors:</span>
                  <span id="Actors">{movie.Actors}</span>
                </p>
                <button id="movie-fav-btn"
                  onClick={addToFavorites}
                >
                  <i
                    className={
                      isFavorite
                        ? "fa-solid fa-heart"
                        : "fa-regular fa-heart"
                    }
                  />
                  {isFavorite
                    ? " Added to Favorites"
                    : " Add to Favorites"}
                </button>
              </div>
            </div>
          )}

          <div className="popular-movie">
            <div className="text">
              <h2>Popular Movies</h2>

            </div>
            <div className="popular-movie-info"

            >
              {popularMovies.map((movie) => (
                <div
                  key={movie.imdbID}
                  className="movie-card"
                  onClick={() => setMovie(movie)}
                >
                  <img
                    src={movie.Poster}
                    alt={movie.Title}
                  />

                  <h3>{movie.Title}</h3>

                  <div className="movie-meta">
                    <p>{movie.Year}</p>

                    <p>
                      <i className="fa-solid fa-star"></i>
                      {" "}
                      {movie.imdbRating}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
        <footer>
          <p>© 2026 Movie Search. All rights reserved.</p>
        </footer>
      </div>
      <div
        className={
          showFavorites
            ? "favorites-sidebar show"
            : "favorites-sidebar"
        }
      >
        <div className="favorites-header">
          <h2><i className="fa-solid fa-heart"></i>MyFavorites ({favoritesMovies.length})</h2>
          <button className="close-btn"
            onClick={() => setShowFavorites(false)}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="favorites-list">

          {favoritesMovies.length === 0 && (
            <p className="empty-favorites">
              No favorites yet
            </p>
          )}
          {favoritesMovies.map((movie) => (
            <div
              key={movie.imdbID}
              className="favorite-card"
              onClick={() => setMovie(movie)}
            >
              <img src={movie.Poster} alt={movie.Title} />

              <div className="favorite-info">
                <h4>{movie.Title}</h4>
                <p>{movie.Year}</p>
                <p><i className="fa-solid fa-star" /> {movie.imdbRating}</p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFavorites(movie.imdbID)
                }}
                className="remove-btn">
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
          ))}

        </div>
      </div>
    </>
  )
}

export default App
