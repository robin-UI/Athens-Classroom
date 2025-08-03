import express from "express";
import pool from "../config/database";

const route = express.Router();

route.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      status: "OK",
      database: "Connected",
      timestamp: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      database: "Disconnected",
      error:
        error instanceof Error
          ? error.message
          : "An unknown error occurred. 😭 😭 😭",
    });
  }
});

export default route;
