import express from "express";
import {
  signup,
  login,
  logout,
  protectedRoute,
  checkAuth,
  updateProfile,
} from "../Services/authServices.js";
import {
  signupValidator,
  loginValidator,
} from "../utils/Validators/authValidator.js";

const router = express.Router();

router.post("/signup", signupValidator, signup);

router.post("/login", loginValidator, login);

router.post("/logout", logout);

router.put("/update-profile", protectedRoute, updateProfile);

router.get("/checkAuth", protectedRoute, checkAuth);

export default router;
