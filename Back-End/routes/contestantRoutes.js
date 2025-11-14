const express = require("express");
const asyncHandler = require("express-async-handler");
const Contestant = require("../models/Contestant");
const Question = require("../models/Question");

const router = express.Router();

// ✅ Register a Contestant
router.post("/register", asyncHandler(async (req, res) => {
    const { email, rollNo, branch, section } = req.body;

    if (!email || !rollNo || !branch || !section) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const existingContestant = await Contestant.findOne({ rollNo });
    if (existingContestant) {
        return res.status(400).json({ message: "Contestant already registered" });
    }

    const newContestant = new Contestant({ email, rollNo, branch, section, start: false, end: false });
    await newContestant.save();

    res.status(201).json({ message: "Contestant registered successfully", contestant: newContestant });
}));

// ✅ Check if a contestant exists by email
router.get("/checkContestantByEmail", asyncHandler(async (req, res) => {
    const { email } = req.query;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    const contestant = await Contestant.findOne({ email });

    if (!contestant) {
        return res.status(200).json({ exists: false, message: "Contestant not found" });
    }

    res.status(200).json({
        exists: true,
        payload: {
            email: contestant.email,
            rollNo: contestant.rollNo,
            start: contestant.start,
            end: contestant.end,
        }
    });
}));

// ✅ Check Contestant Status by Roll Number
router.get("/checkContestant/:rollNo", asyncHandler(async (req, res) => {
    const { rollNo } = req.params;
    
    if (!rollNo) {
        return res.status(400).json({ message: "Roll number is required" });
    }

    const contestant = await Contestant.findOne({ rollNo });

    if (!contestant) {
        return res.status(404).json({ message: "Contestant not found" });
    }

    res.status(200).json({ message: "Roll found", payload: contestant });
}));

// ✅ Start Contest
router.put("/startContest", asyncHandler(async (req, res) => {
    const { rollNo } = req.body;
    if (!rollNo) return res.status(400).json({ message: "Roll number is required" });

    const contestant = await Contestant.findOne({ rollNo });
    if (!contestant) return res.status(404).json({ message: "Contestant not found" });

    contestant.start = true;
    contestant.end = false; 
    await contestant.save();

    res.json({ message: "Contest started successfully" });
}));

// ✅ Save Answer (Track Attempts)
router.post("/saveAnswer", asyncHandler(async (req, res) => {
    const { rollNo, questionId, answer } = req.body;

    if (!rollNo || !questionId || answer === undefined) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const contestant = await Contestant.findOne({ rollNo });
    if (!contestant) {
        return res.status(404).json({ message: "Contestant not found" });
    }

    const existingSolution = contestant.solutions.find(s => s.questionId.equals(questionId));

    if (existingSolution) {
        if (existingSolution.attempts >= 2) {
            return res.status(400).json({ message: "Maximum attempts reached for this question" });
        }
        existingSolution.answer = answer;
        existingSolution.attempts = 2;  
    } else {
        contestant.solutions.push({ questionId, answer, attempts: 2 });
    }

    await contestant.save();
    res.status(200).json({ message: "Answer saved successfully" });
}));

// ✅ Submit Contest & Evaluate Points
router.put("/submitContest", asyncHandler(async (req, res) => {
    const { rollNo, totalTime } = req.body;

    if (!rollNo || totalTime === undefined) {
        return res.status(400).json({ message: "Roll number and total time are required" });
    }

    const contestant = await Contestant.findOne({ rollNo }).populate("solutions.questionId");

    if (!contestant) {
        return res.status(404).json({ message: "Contestant not found" });
    }

    let totalPoints = 0;

    for (const solution of contestant.solutions) {
        const question = solution.questionId; // Already populated
        if (question && solution.answer === question.expectedOutput) {
            if (question.difficulty === "easy") totalPoints += 10;
            if (question.difficulty === "medium") totalPoints += 15;
            if (question.difficulty === "hard") totalPoints += 25;
        }
    }

    contestant.points = totalPoints;
    contestant.totalTime = totalTime;
    contestant.end = true;
    await contestant.save();

    res.status(200).json({ message: "Contest submitted successfully", points: totalPoints });
}));


// ✅ Get Leaderboard (Sorted by Points & Time)
router.get("/leaderboard", asyncHandler(async (req, res) => {
    const leaderboard = await Contestant.find({ end: true })
        .sort({ points: -1, totalTime: 1 })
        .select("rollNo points totalTime");

    res.status(200).json(leaderboard);
}));

// ✅ Update Remaining Time
router.put("/updateTime", asyncHandler(async (req, res) => {
    const { rollNo, remainingTime } = req.body;

    if (!rollNo || remainingTime === undefined) {
        return res.status(400).json({ message: "Roll number and remaining time are required" });
    }

    const contestant = await Contestant.findOne({ rollNo });
    if (!contestant) {
        return res.status(404).json({ message: "Contestant not found" });
    }

    contestant.remainingTime = remainingTime;
    await contestant.save();

    res.status(200).json({ message: "Remaining time updated successfully" });
}));

// ✅ Get Contestant Details
router.get("/getContestant/:rollNo", asyncHandler(async (req, res) => {
    const { rollNo } = req.params;

    if (!rollNo) {
        return res.status(400).json({ message: "Roll number is required" });
    }

    const contestant = await Contestant.findOne({ rollNo }).populate("solutions.questionId");

    if (!contestant) {
        return res.status(404).json({ message: "Contestant not found" });
    }

    res.status(200).json(contestant);
}));

// ✅ Reset Contest for a Contestant
router.put("/resetContest", asyncHandler(async (req, res) => {
    const { rollNo } = req.body;

    if (!rollNo) {
        return res.status(400).json({ message: "Roll number is required" });
    }

    const contestant = await Contestant.findOne({ rollNo });

    if (!contestant) {
        return res.status(404).json({ message: "Contestant not found" });
    }

    contestant.start = false;
    contestant.end = false;
    contestant.points = 0;
    contestant.totalTime = null;
    contestant.solutions = [];
    contestant.remainingTime = 900; 

    await contestant.save();

    res.status(200).json({ message: "Contest reset successfully" });
}));

router.put("/updateTotalTime", asyncHandler( async (req, res) => {
    try {
      const { rollNo, totalTime } = req.body;
  
      const contestant = await Contestant.findOneAndUpdate(
        { rollNo },
        { totalTime },
        { new: true }
      );
  
      if (!contestant) {
        return res.status(404).json({ message: "Contestant not found" });
      }
  
      res.json({ message: "Total time updated successfully", contestant });
    } catch (error) {
      console.error("Error updating total time:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
}));

module.exports = router;
