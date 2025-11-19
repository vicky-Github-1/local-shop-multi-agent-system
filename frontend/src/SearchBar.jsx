import React, { useState } from "react";
import "./App.css"; // or your CSS file where typing-dots CSS is defined

export default function SearchBar({ onSearch, loading }) {
  const [query, setQuery] = useState("");
  const [userId, setUserId] = useState("shubham13");

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(query, userId);
    setQuery(""); // clear after send
  }

  // WhatsApp-style bar
  const containerStyle = {
    position: "fixed",
    bottom: "0",
    left: "0",
    width: "100%",
    background: "rgba(119, 43, 43, 0.1)",
    backdropFilter: "blur(8px)",
    padding: "10px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderTop: "1px solid rgba(255,255,255,0.2)",
    zIndex: 10,
  };

  const inputStyle = {
    flex: 1,
    background: "rgba(236, 232, 232, 0.15)",
    border: "none",
    borderRadius: "25px",
    padding: "10px 15px",
    color: "white",
    outline: "none",
  };

  const userIdStyle = {
    width: "110px",
    background: "rgba(255,255,255,0.15)",
    border: "none",
    borderRadius: "25px",
    padding: "8px 12px",
    color: "white",
    outline: "none",
    fontSize: "13px",
  };

  const sendBtn = {
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    border: "none",
    background: "#0d6efd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "bold",
    fontSize: "16px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
    cursor: "pointer",
  };

  return (
    <form onSubmit={handleSubmit} style={containerStyle}>
      {/* MAIN CHAT INPUT */}
      <input
        type="text"
        style={inputStyle}
        placeholder="Message the agent…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={loading}
      />

      {/* SMALL USER ID */}
      <input
        type="text"
        style={userIdStyle}
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
      />

      {/* SEND BUTTON */}
      <button type="submit" style={sendBtn} disabled={loading}>
        {loading ? (
          <span className="typing-dots">
            <span>.</span>
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        ) : (
          "➤"
        )}
      </button>
    </form>
  );
}
