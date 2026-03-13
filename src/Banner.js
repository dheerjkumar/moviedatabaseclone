import React, { useEffect, useState } from "react";
import YouTube from "react-youtube";
import movieTrailer from "movie-trailer";
import axios from "./axios";
import requests from "./requests";
import "./Banner.css";

function Banner({ onAddToList, myList }) {
  const [movie, setMovie] = useState(null);
  const [trailerId, setTrailerId] = useState("");
  const [myListMessage, setMyListMessage] = useState("");

  useEffect(() => {
    if (!trailerId) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setTrailerId("");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [trailerId]);

  useEffect(() => {
    async function fetchData() {
      try {
        const request = await axios.get(requests.fetchNetflixOriginals);
        const results = request.data?.results || [];
        if (results.length > 0) {
          const randomIndex = Math.floor(Math.random() * results.length);
          setMovie(results[randomIndex]);
        }
      } catch (error) {
        console.error("Failed to fetch banner data", error);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (!myListMessage) return;
    const t = setTimeout(() => setMyListMessage(""), 1800);
    return () => clearTimeout(t);
  }, [myListMessage]);

  const handlePlayClick = () => {
    if (trailerId) {
      setTrailerId("");
      return;
    }

    const query = movie?.title || movie?.name || movie?.original_name || "";
    if (!query) return;

    movieTrailer(query)
      .then((url) => {
        if (!url) return;
        const urlParams = new URLSearchParams(new URL(url).search);
        setTrailerId(urlParams.get("v") || "");
      })
      .catch((error) => {
        console.error("Failed to find banner trailer", error);
      });
  };

  const handleMyListClick = () => {
    if (!movie) return;

    const alreadyInList = Array.isArray(myList)
      ? myList.some((m) => m?.id != null && m.id === movie.id)
      : false;

    if (alreadyInList) {
      setMyListMessage("Already in My List");
      return;
    }

    if (typeof onAddToList === "function") {
      onAddToList(movie);
      setMyListMessage("Added to My List");
    }
  };

  function truncate(str, n) {
    if (!str) return "";
    return str.length > n ? str.substring(0, n - 1) + "..." : str;
  }

  const backgroundUrl = movie?.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : "";

  const opts = {
    height: "390",
    width: "100%",
    playerVars: {
      autoplay: 1,
    },
  };

  return (
    <div className="bannerWrap">
      <header
        className="banner"
        style={{
          backgroundSize: "cover",
          backgroundImage: backgroundUrl ? `url("${backgroundUrl}")` : "none",
          backgroundPosition: "center center",
        }}
      >
        <div className="banner__contents">
          <h1 className="banner__title">
            {movie?.title || movie?.name || movie?.original_name || "Featured"}
          </h1>

          <div className="banner__buttons">
            <button className="banner__button" onClick={handlePlayClick}>
              {trailerId ? "Close" : "Play"}
            </button>
            <button className="banner__button" onClick={handleMyListClick}>
              My List
            </button>
          </div>

          {myListMessage && (
            <div className="banner__myListMessage" role="status" aria-live="polite">
              {myListMessage}
            </div>
          )}

          <p className="banner__description">
            {truncate(movie?.overview, 150)}
          </p>
        </div>

        <div className="banner__fadeBottom" />
      </header>

      {trailerId && (
        <div className="banner__trailer trailerPlayer">
          <button
            type="button"
            className="trailerPlayer__close"
            aria-label="Close trailer"
            onClick={() => setTrailerId("")}
          >
            ✕
          </button>
          <YouTube videoId={trailerId} opts={opts} />
        </div>
      )}
    </div>
  );
}

export default Banner;

