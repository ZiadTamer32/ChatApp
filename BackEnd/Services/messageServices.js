import asyncHandler from "express-async-handler";
import UserModel from "../models/userModel.js";
import MessageModel from "../models/messageModel.js";
import cloudinary from "../utils/cloudinary.js";
import { getReceiverSocketId, io } from "../utils/socket.js";

export const getUsersForSideBar = asyncHandler(
  async function getUsersForSideBar(req, res) {
    const users = await UserModel.find({ _id: { $ne: req.user._id } }); // Show All users except logged in user
    if (!users) return res.status(404).json({ message: "No users found" });
    res.status(200).json({ users });
  }
);

export const getMessages = asyncHandler(async function getMessages(req, res) {
  const { messageId: receiverId } = req.params;
  const messages = await MessageModel.find({
    $or: [
      { sender: req.user._id, receiver: receiverId },
      { sender: receiverId, receiver: req.user._id },
    ],
  });
  if (!messages) return res.status(404).json({ message: "No messages found" });
  res.status(200).json({ messages });
});

export const sendMessage = asyncHandler(async function sendMessage(req, res) {
  const { text, image } = req.body;
  const { messageId: receiverId } = req.params;
  let imageUrl;
  if (image) {
    const uploadResult = await cloudinary.uploader.upload(image);
    imageUrl = uploadResult.secure_url;
  }
  const newMessage = await MessageModel.create({
    text,
    sender: req.user._id,
    receiver: receiverId,
    image: imageUrl,
  });

  await newMessage.save();

  const receiverSocketId = getReceiverSocketId(receiverId);
  if (receiverSocketId) {
    io.to(receiverSocketId).emit("newMessage", newMessage);
  }

  res.status(201).json({ newMessage });
});
