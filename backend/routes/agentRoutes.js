const express = require("express");
const { spawn } = require("child_process");
const router = express.Router();

router.post("/run", (req, res) => {
  const { query, user_id } = req.body;
  const user = user_id || "guest";

  console.log("🔥 Received:", { query, user });

  const py = spawn("python", ["agent.py", query, user], {
    windowsHide: true
  });

  let output = "";
  let errorOutput = "";

  py.stdout.on("data", (data) => {
    console.log("📥 PYTHON STDOUT:", data.toString());
    output += data.toString();
  });

  py.stderr.on("data", (data) => {
    console.log("ℹ PYTHON LOG:", data.toString());
    errorOutput += data.toString();
  });

  py.on("close", (code) => {
    console.log("⚡ PYTHON EXIT CODE:", code);

    
    if (code !== 0) {
      return res.status(500).json({
        error: "Python crashed",
        stderr: errorOutput
      });
    }

    try {
      const json = JSON.parse(output);
      return res.json(json);
    } catch (e) {
      return res.status(500).json({
        error: "Invalid JSON from Python",
        raw: output,
        logs: errorOutput
      });
    }
  });
});

module.exports = router;
