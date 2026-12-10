const express = require("express");
const path = require("path");
const cors = require("cors");
const morgan = require("morgan");

const healthRoutes = require("./routes/health.routes");

function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
  app.use(express.json());
  app.use(morgan("dev"));

  // Profile pictures are not sensitive (unlike note PDFs, which are never
  // served statically), so they're fine to expose as plain static files -
  // this lets <img> tags load them without attaching an auth header.
  app.use(
    "/uploads/avatars",
    express.static(path.join(__dirname, "..", "uploads", "avatars"))
  );

  // Prevent the browser from ever serving stale API JSON from its HTTP cache
  app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  app.use("/api/health", healthRoutes);
  app.use("/api/auth", require("./routes/auth.routes"));
  app.use("/api/subjects", require("./routes/subject.routes"));
  app.use("/api", require("./routes/note.routes"));
  app.use("/api/admin", require("./routes/admin.routes"));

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
