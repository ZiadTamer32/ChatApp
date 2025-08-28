import express from "express";
import http from "http";
import { Server } from "socket.io";

import dotenv from "dotenv";
dotenv.config({ path: "./config.env" });

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
  },
});

const userMap = {};

export function getReceiverSocketId(userId) {
  return userMap[userId];
}

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId) userMap[userId] = socket.id;

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", Object.keys(userMap));

  console.log("A user connected", socket.id);
  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);
    delete userMap[userId];
    io.emit("getOnlineUsers", Object.keys(userMap));
  });
});

export { app, server, io };
