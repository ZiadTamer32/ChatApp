import jwt from "jsonwebtoken";
const generateToken = (userId, res) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  res.cookie("ChatToken", token, {
    httpOnly: true, // Prevent client-side access
    sameSite: process.env.NODE_ENV === "development" ? "lax" : "none",
    secure: process.env.NODE_ENV !== "development", // true in production
    maxAge: 90 * 24 * 60 * 60 * 1000, // 90 days
  });
  return token;
};

export default generateToken;
