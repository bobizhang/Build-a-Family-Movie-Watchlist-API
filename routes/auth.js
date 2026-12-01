import express from "express";
import bcrypt from "bcryptjs";
import { findByUsername } from "../utils/db.js";
import { signToken } from "../utils/jwt.js";

const router = express.Router();

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "username and password are required" });
  }

  const user = findByUsername(username);

  if (user === null) {
    return res.status(401).json({ message: "username is not exist" })
  }

  const match = await bcrypt.compare(password, user.passwordHash);

  if (!match) return res.status(401).json({ message: "Wrong password" });

  const token = signToken({
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
    });
  res.status(200).json({ message: "login sucessful", token });
})

export default router