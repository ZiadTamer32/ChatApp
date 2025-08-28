import express from "express";
import { protectedRoute } from "../Services/authServices.js";
import {
  getMessages,
  getUsersForSideBar,
  sendMessage,
} from "../Services/messageServices.js";

const router = express.Router();

router.get("/users", protectedRoute, getUsersForSideBar);

router.get("/:messageId", protectedRoute, getMessages);

router.post("/send/:messageId", protectedRoute, sendMessage);

export default router;
