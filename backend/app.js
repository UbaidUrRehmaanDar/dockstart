import express from "express";
import morgan from "morgan";
import path from "node:path";
import apiRouter from "./controllers/index.js";

const app = express();

// Do not advertise the framework in responses.
app.disable("x-powered-by");

app.use(express.json());

// HTTP request logging helps while developing and auditing the app.
const logFormat = app.get("env") === "production" ? "combined" : "dev";
app.use(morgan(logFormat));

// Load the API routes under /api
app.use("/api", apiRouter);

// In production the built React client is served by this same container.
// The Dockerfile copies the client build to ../frontend/dist.
if (process.env.NODE_ENV === "production") {
  const clientDist = path.join(import.meta.dirname, "../frontend/dist");

  app.use(express.static(clientDist));

  // Any unknown GET route is handed to the React router, but API routes
  // must stay API routes so unknown endpoints return JSON 404s.
  app.get("*", (req, res, next) => {
    if (req.path === "/api" || req.path.startsWith("/api/")) {
      return next();
    }
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// 404 route
app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
  });
});

// Error route: catches all errors
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(err.status || 500).json({
    error: {
      code: err.status || 500,
      message: err.message,
    },
  });
});

export default app;
