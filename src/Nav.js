import React, { useEffect, useState } from "react";
import "./Nav.css";

function Nav({ setUser, searchTerm, onSearchTermChange }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    function handleScroll() {
      if (window.scrollY > 100) {
        setShow(true);
      } else {
        setShow(false);
      }
    }

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className={`nav ${show ? "nav__black" : ""}`}>
      <img
        className="nav__logo"
        src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg"
        alt="Netflix Logo"
      />

      <div className="nav__right">
        <input
          type="text"
          className="nav__searchInput"
          placeholder="Search movies..."
          value={searchTerm}
          onChange={(e) => onSearchTermChange?.(e.target.value)}
        />
        <button
          className="nav__signOutButton"
          onClick={() => {
            try {
              localStorage.removeItem("currentUser");
            } catch {
              // ignore
            }
            if (setUser) {
              setUser(null);
            }
          }}
        >
          Sign Out
        </button>
        <img
          className="nav__avatar"
          src="https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png"
          alt="User Avatar"
        />
      </div>
    </div>
  );
}

export default Nav;

