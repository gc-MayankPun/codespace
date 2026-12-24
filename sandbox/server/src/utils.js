import jwt from "jsonwebtoken";

export function verifyToken(token) {
  try {
    return jwt.verify(token, process.envJWT_SECRET);
  } catch (err) {
    console.error("Token verification failed:", err);
    return null;
  }
}
