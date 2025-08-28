import ErrorValidator from "../../middleware/ErrorValidator.js";
import UserModel from "../../models/userModel.js";
import bcryptjs from "bcryptjs";
import { check } from "express-validator";

export const signupValidator = [
  check("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .custom(async (value) => {
      const user = await UserModel.findOne({ email: value });
      if (user) {
        throw new Error("Email already exists");
      }
    }),

  check("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 3 })
    .withMessage("Full name must be at least 3 characters long"),

  check("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/[0-9]/)
    .withMessage("Password must contain a number")
    .matches(/[A-Z]/)
    .withMessage("Password must contain an uppercase letter")
    .matches(/[!@#$%^&*]/)
    .withMessage("Password must contain a special character"),

  ErrorValidator,
];

export const loginValidator = [
  check("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .custom(async (value) => {
      const user = await UserModel.findOne({ email: value });
      if (!user) {
        throw new Error("Invalid Credentials");
      }
    }),

  check("password").custom(async (value, { req }) => {
    const user = await UserModel.findOne({ email: req.body.email });
    if (!user) {
      throw new Error("Invalid Credentials");
    }
    const isPasswordCorrect = await bcryptjs.compare(value, user.password);
    if (!isPasswordCorrect) {
      throw new Error("Invalid Credentials");
    }
  }),

  ErrorValidator,
];
