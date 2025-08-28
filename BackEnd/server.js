import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import path from "path";
import { config } from "dotenv";

config({ path: "./config.env" });

import connectDB from "./config/database.js";
import authRoutes from "./Routes/authRoutes.js";
import messageRoutes from "./Routes/messageRoutes.js";
import globalError from "./middleware/globalError.js";
import { app, server } from "./utils/socket.js";

// Database
connectDB();

// CORS
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

// JSON PARSE
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

const __dirname = path.resolve();

// Logging (dev only)
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
  console.log("Running in development mode");
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/message", messageRoutes);

// Not found
app.all("*", (req, res) =>
  res.status(404).json({ message: `This route ${req.originalUrl} not found` })
);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../FrontEnd/dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../FrontEnd", "dist", "index.html"));
  });
}

//Global Error
app.use(globalError);

// Server
server.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
