require('dotenv').config();
const express = require("express");
const cors = require("cors");
const shopRoutes = require("./routes/shopRoutes");
const agentRoutes = require("./routes/agentRoutes");
const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Routes
app.use("/api/shops", shopRoutes);
// Agent route
app.use("/api/agent", agentRoutes); 
// Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
