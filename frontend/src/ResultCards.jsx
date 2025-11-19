export default function ResultCards({ type, data, query, loading }) {
  const bubbleAI = {
    background: "rgba(255,255,255,0.1)",
    color: "white",
    padding: "12px 15px",
    borderRadius: "15px",
    marginBottom: "12px",
    width: "fit-content",
    maxWidth: "85%",
    backdropFilter: "blur(6px)",
  };

  const bubbleUser = {
    background: "#0d6efd",
    color: "white",
    padding: "12px 15px",
    borderRadius: "15px",
    marginBottom: "6px",
    width: "fit-content",
    maxWidth: "85%",
    marginLeft: "auto",
  };

  // ===============================================
  // USER MESSAGE
  // ===============================================
  if (type === "user") {
    return (
      <div style={{ marginBottom: "20px" }}>
        <div style={bubbleUser}>
          <strong>You:</strong> {query}
        </div>
      </div>
    );
  }

  // ===============================================
  // AI MESSAGE
  // ===============================================
  if (type === "ai") {
    const tool = data?.tool_used;
    const result = data?.tool_result;
    const market = data?.market_price;

    return (
      <div style={{ marginBottom: "25px" }}>

        {/* ===================================================
            1) UPDATE INVENTORY RESULT (special UI)
        =================================================== */}
        {tool === "update_inventory" && result && (
          <div style={bubbleAI}>
            <strong style={{ color: "#4fe075" }}> Inventory Updated</strong>

            <div style={{ marginTop: "10px" }}>
              <strong>Item:</strong> {result.updatedItem.item}
            </div>

            {"price" in result.updatedItem && (
              <div>
                <strong>New Price:</strong> ₹{result.updatedItem.price}
              </div>
            )}

            {"qty" in result.updatedItem && (
              <div>
                <strong>New Quantity:</strong> {result.updatedItem.qty}
              </div>
            )}

            <div style={{ marginTop: "8px", opacity: 0.7 }}>
              <strong>Shop:</strong> {result.shop.name} ({result.shop.location})
            </div>
          </div>
        )}

        {/* ===================================================
            2) SEARCH RESULTS (Local shops)
        =================================================== */}
        {tool !== "update_inventory" && tool !== "set_favorite_shop" && (
          <div style={bubbleAI}>
            <strong>Local Shops</strong>

            {Array.isArray(result) && result.length > 0 ? (
              result.map((s, i) => (
                <div key={i} style={{ marginTop: "10px" }}>
                  <strong>{s.shopName}</strong>
                  <div style={{ fontSize: "13px", opacity: 0.7 }}>
                    {s.location}
                  </div>
                  <div className="fw-bold">
                    {s.item} — ₹{s.price}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ opacity: 0.8 }}>No results found</div>
            )}
          </div>
        )}

        {/* ===================================================
            3) MARKET PRICE ANALYSIS
        =================================================== */}
        {tool !== "update_inventory" &&tool !== "set_favorite_shop" && (
        <div
          style={{
            ...bubbleAI,
            marginTop: "10px",
            fontSize: "14px",
          }}
        >
          <strong>Market Price Analysis</strong>

          {!market || market?.error ? (
            <div style={{ marginTop: "6px", opacity: 0.8 }}>
              No market analysis available
            </div>
          ) : (
            <div style={{ marginTop: "6px" }}>

              {/* Price Range */}
              {market.range && (
                <div>
                  <strong>Price Range:</strong> {market.range}
                </div>
              )}

              {/* Prices List */}
              {market.prices && market.prices.length > 0 && (
                <div style={{ marginTop: "6px" }}>
                  <strong>Prices Found:</strong>
                  <ul style={{ marginTop: "4px", paddingLeft: "18px" }}>
                    {market.prices.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sellers */}
              {market.sellers && market.sellers.length > 0 && (
                <div style={{ marginTop: "6px" }}>
                  <strong>Sellers:</strong>
                  <ul style={{ marginTop: "4px", paddingLeft: "18px" }}>
                    {market.sellers.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
        )}
        {tool === "set_favorite_shop" && result && (
  <div style={bubbleAI}>
    <strong style={{ color: "#4fe075" }}>Favorite Shop Updated </strong>

    <div style={{ marginTop: "10px" }}>
      <strong>Shop ID:</strong> {result.favorite_shop}
    </div>

    {result.shop_info && (
      <>
        <div>
          <strong>Name:</strong> {result.shop_info.name}
        </div>
        <div style={{ opacity: 0.7 }}>
          <strong>Location:</strong> {result.shop_info.location}
        </div>
      </>
    )}

    <div style={{ marginTop: "8px", opacity: 0.8 }}>
      This shop will now appear first in your searches.
    </div>
  </div>
)}

      </div>
      
    );
  }

  return null;
}
