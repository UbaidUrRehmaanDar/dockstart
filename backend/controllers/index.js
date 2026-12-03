import express from "express";
import { sequelize } from "../models/index.js";
import microPostsController from "./microPosts.js";

const router = express.Router();

// Liveness/readiness probe used by Docker and CI.
router.get("/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    console.error("Health check failed:", err.message);
    res.status(503).json({ status: "unavailable", database: "disconnected" });
  }
});

router.use("/micro_posts", microPostsController);

export default router;
