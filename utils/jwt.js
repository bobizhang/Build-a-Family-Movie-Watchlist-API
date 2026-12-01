import jwt from "jsonwebtoken";

export function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });
}

// export function verifyToken(token) {
//   try {
//     // const payload = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
//     const payload = jwt.verify(token, process.env.JWT_SECRET);
//     return payload;
//   } catch (err) {
//     return null;
//   }
// }

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}