import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from 'helmet';

// Routes 🚦🚦🚦
import healthRoutes from "./routes/health.route"
import studentRoutes from "./routes/students.route"

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test database connection
app.use("/health", healthRoutes)

app.use("/api/students", studentRoutes);

app.listen(PORT, () => {
  console.log(`SMS server running on port ${PORT} 😄 😄 😄`);
});

export default app;
