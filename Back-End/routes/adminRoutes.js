const express = require("express");
const asyncHandler = require("express-async-handler");
const Question = require("../models/Question");
const Admin = require("../models/Admin");

const router = express.Router();

// ✅ Register Admin
router.post("/register", asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
        return res.status(400).json({ message: "Admin already registered" });
    }

    const newAdmin = new Admin({ email });
    await newAdmin.save();

    res.status(201).json({ message: "Admin registered successfully", admin: newAdmin });
}));

// ✅ Add a Question (Only Admin)
router.post("/add", asyncHandler(async (req, res) => {
    const { title, description, difficulty, expectedOutput } = req.body;

    if (!title || !description || !difficulty || !expectedOutput) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const question = new Question({ title, description, difficulty, expectedOutput });
    await question.save();

    res.status(201).json({ message: "Question added successfully", question });
}));

// ✅ Get all Questions
router.get("/questions", asyncHandler(async (req, res) => {
    const questions = await Question.find();
    res.status(200).json(questions);
}));

router.get("/questions/:id",asyncHandler( async (req, res) => {
    try {
      const { id } = req.params;
      const question = await Question.findById(id);
  
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }
  
      res.status(200).json(question);
    } catch (error) {
      res.status(500).json({ message: "Error fetching question", error });
    }
  }));

// ✅ Check if User is Admin
router.get("/checkAdmin", asyncHandler(async (req, res) => {
    const { email } = req.query; 

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    const admin = await Admin.findOne({ email });
    res.status(200).json({ isAdmin: !!admin,payload:admin });
}));

module.exports = router;
