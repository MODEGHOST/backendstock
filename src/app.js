import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
dotenv.config();

import authRoutes from "./routes/auth.routes.js";
import HttpError from "./utils/httpError.js";

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:5173"],
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);

app.use((req, _res, next) => next(new HttpError(404, "Not found")));
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const message = err.message || "Server error";
  if (status >= 500) console.error(err);
  res.status(status).json({ error: message });
});

export default app;
