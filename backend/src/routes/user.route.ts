import express from "express";
// import { DatabaseService } from "../services/database.service";

const route = express.Router();

// Game API routes
route.post("/api/users/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    // Add password hashing here
    // const user = await DatabaseService.createUser(username, email, password);
    // res.status(201).json({
    //   user: { id: user.id, username: user.username, email: user.email },
    // });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "An unknown error occurred. 😭 😭 😭" });
    }
  }
});
