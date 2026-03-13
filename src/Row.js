import React, { useEffect, useMemo, useRef, useState } from "react";
import YouTube from "react-youtube";
import movieTrailer from "movie-trailer";
import axios from "./axios";
import "./Row.css";

const baseImageUrl = "https://image.tmdb.org/t/p/original/";

function Row({
  title,
  fetchUrl,
  movies: moviesProp,
  onAddToList,
  onRemoveFromList,
  onMoviesLoaded,
}) {
  const [movies, setMovies] = useState([]);
  const [trailerUrl, setTrailerUrl] = useState("");
  const postersRef = useRef(null);
  const [removingIds, setRemovingIds] = useState(() => new Set());

  useEffect(() => {
    if (!trailerUrl) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setTrailerUrl("");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [trailerUrl]);

  useEffect(() => {
    // If movies are provided via props (e.g. "My List"), use them directly
    if (Array.isArray(moviesProp)) {
      setMovies(moviesProp);
      return;
    }

    async function fetchData() {
      try {
        const request = await axios.get(fetchUrl);
        setMovies(request.data?.results || []);
      } catch (error) {
        console.error("Failed to fetch row data", error);
      }
    }

    if (fetchUrl) {
      fetchData();
    }
  }, [fetchUrl, moviesProp]);

  useEffect(() => {
    if (typeof onMoviesLoaded === "function") {
      onMoviesLoaded(title, movies);
    }
  }, [movies, onMoviesLoaded, title]);

  const addToList = (movie) => {
    if (onAddToList) {
      onAddToList(movie);
    }
  };

  const isMyListRow = title === "My List";

  const removeFromList = (movieId) => {
    if (!isMyListRow || typeof onRemoveFromList !== "function") return;

    setRemovingIds((prev) => {
      const next = new Set(prev);
      next.add(movieId);
      return next;
    });

    window.setTimeout(() => {
      onRemoveFromList(movieId);
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(movieId);
        return next;
      });
    }, 180);
  };

  const handleClick = (movie) => {
    if (trailerUrl) {
      setTrailerUrl("");
    } else {
      movieTrailer(movie?.name || movie?.title || movie?.original_name || "")
        .then((url) => {
          if (!url) return;
          const urlParams = new URLSearchParams(new URL(url).search);
          setTrailerUrl(urlParams.get("v") || "");
        })
        .catch((error) => {
          console.error("Failed to find trailer", error);
        });
    }
  };

  const opts = {
    height: "390",
    width: "100%",
    playerVars: {
      autoplay: 1,
    },
  };

  const truncate = (str, n) => {
    if (!str) return "";
    return str.length > n ? str.substring(0, n - 1) + "..." : str;
  };

  const scrollAmount = useMemo(() => {
    // Roughly a "screenful" of posters, but still feels good on mobile.
    const approxPosterWidth = 160 + 10; // poster + gap
    return approxPosterWidth * 6;
  }, []);

  const scrollPosters = (direction) => {
    const el = postersRef.current;
    if (!el) return;

    const left = direction === "left" ? -scrollAmount : scrollAmount;
    el.scrollBy({ left, behavior: "smooth" });
  };

  return (
    <div className="row">
      <h2
        className={`row__title ${
          title === "My List" ? "row__title--myList" : ""
        }`}
      >
        {title}
      </h2>

      <div className="row__postersWrap">
        <button
          type="button"
          className="row__arrow row__arrow--left"
          aria-label={`Scroll ${title} left`}
          onClick={() => scrollPosters("left")}
        >
          ‹
        </button>

        <div className="row__posters" ref={postersRef}>
        {movies
          .filter((movie) => movie.poster_path)
          .map((movie) => (
            <div
              className={`row__posterWrapper ${
                removingIds.has(movie.id) ? "row__posterWrapper--removing" : ""
              }`}
              key={movie.id}
            >
              <div
                className="row__posterContainer"
                onClick={() => handleClick(movie)}
              >
                <img
                  className="row__poster"
                  src={`${baseImageUrl}${movie.poster_path}`}
                  alt={movie.name || movie.title}
                />
                <div className="row__posterInfo">
                  <h3 className="row__posterTitle">
                    {movie.title || movie.name || movie.original_name}
                  </h3>
                  <p className="row__posterRating">
                    Rating: {movie.vote_average ?? "N/A"}
                  </p>
                  <p className="row__posterOverview">
                    {truncate(movie.overview, 50)}
                  </p>
                </div>
              </div>

              {isMyListRow ? (
                <button
                  type="button"
                  className="row__deleteButton"
                  aria-label="Remove from My List"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromList(movie.id);
                  }}
                >
                  ✕
                </button>
              ) : (
                <button
                  type="button"
                  className="row__addButton"
                  aria-label="Add to My List"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToList(movie);
                  }}
                >
                  +
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          className="row__arrow row__arrow--right"
          aria-label={`Scroll ${title} right`}
          onClick={() => scrollPosters("right")}
        >
          ›
        </button>
      </div>

      {trailerUrl && (
        <div className="trailerPlayer">
          <button
            type="button"
            className="trailerPlayer__close"
            aria-label="Close trailer"
            onClick={() => setTrailerUrl("")}
          >
            ✕
          </button>
          <YouTube videoId={trailerUrl} opts={opts} />
        </div>
      )}
    </div>
  );
}

export default Row;

