export default function SessionPanel({ session }) {
console.log("SessionPanel data:", session);
  // Container (glass card)
const panelStyle = {
  background: "rgba(255,255,255,0.08)",
  borderRadius: "16px",
  padding: "20px",
  backdropFilter: "blur(10px)",
  boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
  color: "white",
  height: "70vh",
  overflowY: "auto",
};


  const headerStyle = {
    fontSize: "22px",
    fontWeight: "600",
    marginBottom: "15px",
    borderBottom: "1px solid rgba(255,255,255,0.2)",
    paddingBottom: "10px",
  };

  const emptyStyle = {
    textAlign: "center",
    padding: "20px",
    color: "#bbb",
    fontSize: "15px",
  };

  const listStyle = {
    background: "rgba(255,255,255,0.07)",
    padding: "12px",
    borderRadius: "10px",
    listStyleType: "none",
    marginTop: "10px",
  };

  const listItem = {
    padding: "8px 10px",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
    color: "#e5e5e5",
    fontSize: "14px",
  };

  const lastInteractionStyle = {
    color: "#d1d1d1",
    marginBottom: "10px",
    fontSize: "15px",
  };

  return (
   <div style={panelStyle}>
  <h3 style={headerStyle}>Session Info</h3>

  {!session ? (
    <div style={emptyStyle}>No session yet</div>
  ) : (
    <>
      <h4 style={{ marginTop: "20px", color: "#fff" }}>Last Searches</h4>
      <ul style={listStyle}>
        {session.last_searches?.map((s, i) => (
          <li key={i} style={listItem}>
            {s}
          </li>
        ))}
      </ul>

      {session.favorite_shop && (
        <>
          <h4 style={{ marginTop: "20px", color: "#fff" }}>Favorite Shop</h4>
          <div style={listItem}>{session.favorite_shop}</div>
        </>
      )}
    </>
  )}
</div>
  );
}
