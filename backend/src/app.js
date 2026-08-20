const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const healthRoutes = require("./routes/health.routes");

function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
  app.use(express.json());
  app.use(morgan("dev"));

  // Prevent the browser from ever serving stale API JSON from its HTTP cache
  app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  app.use("/api/health", healthRoutes);
  app.use("/api/auth", require("./routes/auth.routes"));
  app.use("/api/subjects", require("./routes/subject.routes"));
  app.use("/api", require("./routes/note.routes"));

  // Day 4+ routes will be mounted here:
  // app.use("/api/admin/requests", require("./routes/accessRequest.routes"));

  app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
  });

  // Centralized error handler - keep last
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
      message: err.message || "Something went wrong",
    });
  });

  return app;
}

module.exports = createApp;
