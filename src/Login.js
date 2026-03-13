import React, { useState } from "react";
import "./Login.css";

function Login({ onAuthSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSignUp = (e) => {
    if (e) e.preventDefault();
  
    if (!username || !password) {
      setError("Please enter a username and password.");
      return;
    }
  
    const credentials = { username, password };
  
    localStorage.setItem("credentials", JSON.stringify(credentials));
    const user = { username };
    localStorage.setItem("user", JSON.stringify(user));
  
    setError("");
  
    if (onAuthSuccess) {
      onAuthSuccess(user);
    }
  };
  const handleSignIn = (e) => {
    if (e) e.preventDefault();
  
    const stored = localStorage.getItem("credentials");
  
    if (!stored) {
      setError("No account found. Please sign up first.");
      return;
    }
  
    const saved = JSON.parse(stored);
  
    if (
      saved.username === username.trim() &&
      saved.password === password
    ) {
      const user = { username: saved.username };
      localStorage.setItem("user", JSON.stringify(user));
      setError("");
  
      if (onAuthSuccess) {
        onAuthSuccess(user);
      }
    } else {
      setError("Invalid username or password.");
    }
  };

  return (
    <div className="login">
      <div className="login__overlay" />
      <div className="login__container">
        <h1 className="login__title">Sign In</h1>

        <input
          type="text"
          className="login__input"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          className="login__input"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <div className="login__error">{error}</div>}

        <button
  className="login__button login__button--primary"
  onClick={handleSignIn}
>
  Sign In
</button>

<button
  className="login__button login__button--secondary"
  onClick={handleSignUp}
>
  Sign Up
</button>

        <p className="login__note">
          This demo uses a simple username/password stored in your browser.
        </p>
      </div>
    </div>
  );
}

export default Login;

