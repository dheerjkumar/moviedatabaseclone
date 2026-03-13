import React, { useEffect, useMemo, useState } from "react";
import Nav from "./Nav";
import Banner from "./Banner";
import Row from "./Row";
import Login from "./Login";
import requests from "./requests";

function App() {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("currentUser");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [myList, setMyList] = useState(() => {
    try {
      const stored = localStorage.getItem("myList");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("myList", JSON.stringify(myList));
    } catch {
      // ignore write errors
    }
  }, [myList]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
      } else {
        localStorage.removeItem("currentUser");
      }
    } catch {
      // ignore write errors
    }
  }, [user]);

  const handleAddToList = (movie) => {
    setMyList((prev) => {
      if (prev.some((m) => m.id === movie.id)) {
        return prev;
      }
      return [...prev, movie];
    });
  };

  const handleRemoveFromList = (movieId) => {
    setMyList((prev) => prev.filter((m) => m?.id !== movieId));
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [movieIndex, setMovieIndex] = useState(() => ({}));

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const handleMoviesLoaded = (_rowTitle, movies) => {
    if (!Array.isArray(movies) || movies.length === 0) return;
    setMovieIndex((prev) => {
      const next = { ...prev };
      for (const m of movies) {
        if (m?.id != null) next[m.id] = m;
      }
      return next;
    });
  };

  const allMovies = useMemo(() => Object.values(movieIndex), [movieIndex]);

  const searchResults = useMemo(() => {
    if (!debouncedSearchTerm) return [];
    const q = debouncedSearchTerm.toLowerCase();
    return allMovies.filter((m) => {
      const name = (m?.title || m?.name || m?.original_name || "").toString();
      return name.toLowerCase().includes(q);
    });
  }, [allMovies, debouncedSearchTerm]);

  if (!user) {
    return (
      <div className="app">
       <Login onAuthSuccess={setUser} />
      </div>
    );
  }

  return (
    <div className="app">
      <Nav
        setUser={setUser}
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
      />
      <Banner onAddToList={handleAddToList} myList={myList} />

      {debouncedSearchTerm && (
        <Row
          title={`Search Results`}
          movies={searchResults}
          onAddToList={handleAddToList}
        />
      )}

      {myList.length > 0 && (
        <Row
          title="My List"
          movies={myList}
          onAddToList={handleAddToList}
          onRemoveFromList={handleRemoveFromList}
          onMoviesLoaded={handleMoviesLoaded}
        />
      )}

      <Row
        title="NETFLIX ORIGINALS"
        fetchUrl={requests.fetchNetflixOriginals}
        onAddToList={handleAddToList}
        onMoviesLoaded={handleMoviesLoaded}
      />
      <Row
        title="Trending Now"
        fetchUrl={requests.fetchTrending}
        onAddToList={handleAddToList}
        onMoviesLoaded={handleMoviesLoaded}
      />
      <Row
        title="Top Rated"
        fetchUrl={requests.fetchTopRated}
        onAddToList={handleAddToList}
        onMoviesLoaded={handleMoviesLoaded}
      />
      <Row
        title="Action Movies"
        fetchUrl={requests.fetchActionMovies}
        onAddToList={handleAddToList}
        onMoviesLoaded={handleMoviesLoaded}
      />
      <Row
        title="Comedy Movies"
        fetchUrl={requests.fetchComedyMovies}
        onAddToList={handleAddToList}
        onMoviesLoaded={handleMoviesLoaded}
      />
    </div>
  );
}

export default App;
