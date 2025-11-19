import React, { useState, useEffect, useRef } from "react";
import SearchBar from "./SearchBar";
import ResultCards from "./ResultCards";
import SessionPanel from "./SessionPanel";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]); // store all chats
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  // Auto-scroll to BOTTOM on new messages
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  async function runQuery(query, userId = "shubham13") {
    setLoading(true);
    setError("");

    // Add user message at bottom (normal chat order)
    setMessages((prev) => [...prev, { type: "user", query }]);

    try {
      const res = await fetch("http://localhost:5000/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, user_id: userId }),
      });

      if (!res.ok) throw new Error("Backend error: " + res.status);

      const data = await res.json();

      // Add AI response at bottom
      setMessages((prev) => [...prev, { type: "ai", query, data }]);
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  }

  // =====================
  // STYLES
  // =====================
  const layoutStyle = {
    minHeight: "100vh",
    background: "#0B141A",
    display: "flex",
    flexDirection: "column",
  };

  const headerStyle = {
    position: "sticky",
    top: 0,
    zIndex: 1000,
    background: "#202C33",
    padding: "15px 20px",
    color: "white",
    borderBottom: "1px solid #2F3B43",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  };

  const chatBodyStyle = {
    flex: 1,
    overflowY: "auto",
    padding: "20px",
  };

  const sidePanelStyle = {
    position: "sticky",
    top: "90px",
    alignSelf: "flex-start",
    zIndex: 900,
    background: "#0B141A",
    color: "white",
    height: "fit-content",
    padding: "20px",
    borderLeft: "1px solid #2F3B43",
  };

  return (
    <div style={layoutStyle}>
      {/* HEADER */}
      <div style={headerStyle}>
        <div>
          <h4 className="m-0">Local Shop Agent</h4>
          <small style={{ opacity: 0.7 }}>Online — Ask me anything</small>
        </div>
        <span className="badge bg-success">Live</span>
      </div>

      {/* MAIN CONTENT */}
      <div className="d-flex" style={{ flex: 1 }}>
        {/* CHAT AREA */}
        <div className="flex-grow-1" style={chatBodyStyle}>
          {error && <div className="alert alert-danger w-75">{error}</div>}

          {/* WELCOME MESSAGE IF NO MESSAGES YET */}
          {messages.length === 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "70vh",
                color: "white",
                fontSize: "16px",
              }}
            >
              <div
                style={{
                  background: "rgba(255,255,255,0.1)",
                  padding: "20px 25px",
                  borderRadius: "15px",
                  maxWidth: "80%",
                  backdropFilter: "blur(6px)",
                  textAlign: "center",
                }}
              >
                <strong>Local Shop Agent : </strong> Welcome! How can I help you
                today?
              </div>
            </div>
          )}

          {/* SHOW ALL CHAT MESSAGES (old → new) */}
          {messages.map((msg, i) => (
            <ResultCards
              key={i}
              type={msg.type}
              query={msg.query}
              data={msg.data}
              loading={loading && i === messages.length - 1}
            />
          ))}

          {/* scroll anchor at bottom */}
          <div ref={bottomRef}></div>
        </div>

        {/* SIDE PANEL */}
        <div style={{ width: "300px", ...sidePanelStyle }}>
          <SessionPanel session={messages[messages.length - 1]?.data?.session} />
        </div>
      </div>

      {/* INPUT BAR */}
      <div
        style={{
          padding: "15px",
          background: "#202C33",
          borderTop: "1px solid #2F3B43",
        }}
      >
        <SearchBar loading={loading} onSearch={runQuery} />
      </div>
    </div>
  );
}
