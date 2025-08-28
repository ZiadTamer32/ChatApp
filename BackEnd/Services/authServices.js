import asyncHandler from "express-async-handler";
import bcryptjs from "bcryptjs";
import UserModel from "../models/userModel.js";
import generateToken from "../utils/generateToken.js";
import jwt from "jsonwebtoken";
import cloudinary from "../utils/cloudinary.js";

export const signup = asyncHandler(async function signup(req, res) {
  const { email, fullName, password } = req.body;

  // Hash password first
  const hashedPassword = await bcryptjs.hash(password, 10);

  // Store hashed password instead of plain one
  const user = await UserModel.create({
    email,
    fullName,
    password: hashedPassword,
  });

  // Generate JWT token
  const token = generateToken(user._id, res);

  res.status(201).json({ user, token });
});

export const login = asyncHandler(async function login(req, res) {
  const { email } = req.body;

  const user = await UserModel.findOne({ email });

  const token = generateToken(user._id, res);

  res.status(200).json({ user: { ...user._doc, password: undefined }, token });
});

export const logout = function logout(req, res) {
  res.clearCookie("ChatToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: process.env.NODE_ENV === "development" ? "lax" : "none",
  });
  res.status(200).json({ message: "Logout successful" });
};

export const protectedRoute = asyncHandler(async function protectedRoute(
  req,
  res,
  next
) {
  const token = req.cookies.ChatToken;
  if (!token)
    return res.status(401).json({ message: "Unauthorized - No Token" });

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (!decoded)
    return res.status(401).json({ message: "Unauthorized - Invalid Token" });

  const user = await UserModel.findById(decoded.id).select("-password");
  if (!user)
    return res.status(401).json({ message: "Unauthorized - User not found" });

  req.user = user;

  next();
});

export const updateProfile = asyncHandler(async function updateProfile(
  req,
  res
) {
  const { profilePic } = req.body;
  const userId = req.user._id;
  const uploadResult = await cloudinary.uploader.upload(profilePic);

  const user = await UserModel.findByIdAndUpdate(
    userId,
    { profilePic: uploadResult.secure_url },
    { new: true }
  ).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.status(200).json({ user });
});

export const checkAuth = (req, res) => {
  res.status(200).json({ user: req.user });
};
