import express from "express";
import { generateToken } from "../middlewares/jwt.js";
import saveInDb, { findDb } from "../services/user.js";
const router = express.Router();


router.post("/register", async (req, res) => {
  try {
    const user = req.body;
    const savedUser = await saveInDb(user);
    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const loginUser = await findDb({ username, password });

    if (!loginUser) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (loginUser.isBlocked) {
      return res.status(403).json({ message: "Your account has been blocked" });
    }

    // Generate token using actual DB user
    const token = generateToken({ id: loginUser._id, email: loginUser.email });
    console.log("Arman",token);

    res.status(200).json({
      message: "Login successful",
      user: loginUser,
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


export default router;