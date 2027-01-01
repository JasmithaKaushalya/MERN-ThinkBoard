import express from "express";
import cors from "cors";
import "dotenv/config";
import path from "node:path";

import notesRoutes from "./routes/notesRoutes.js";
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";

const app = express();
const PORT = process.env.PORT || 5001;
const production = process.env.NODE_ENV === "production";
const frontend = path.resolve(import.meta.dirname, "../../frontend/dist");

if (!production) {
  app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
}

app.use("/api/notes", rateLimiter, express.json(), notesRoutes);
app.use("/api", (req, res) => res.status(404).json({ message: "API route not found" }));

app.use(express.static(frontend));
app.get("*", (req, res) => {
  res.sendFile(path.join(frontend, "index.html"));
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status === 413) return res.status(413).json({ message: "This note is too large." });
  if (err.status === 400) return res.status(400).json({ message: "Invalid request." });
  if (err.status === 404) return res.status(404).send("Run npm run build from the project folder.");
  res.status(500).json({ message: "Internal server error" });
});

connectDB().then(() => {
  const host = production ? "0.0.0.0" : "127.0.0.1";
  app.listen(PORT, host, () => {
    console.log(production ? "Server started on port " + PORT : "Open http://127.0.0.1:" + PORT);
  });
});
