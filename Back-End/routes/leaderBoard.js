const express = require("express");
const router = express.Router();
const Leaderboard = require("../models/Leaderboard");

// POST: Add or Update Leaderboard Entry
router.post("/addContestant", async (req, res) => {
    try {
      const { email, rollNo, points, totalTime } = req.body;
  
      // Check if user already exists in the leaderboard
      let contestant = await Leaderboard.findOne({ email });
  
      if (contestant) {
        // Update existing contestant data
        contestant.points = points;
        contestant.totalTime = totalTime;
        await contestant.save();
      } else {
        // Create new contestant entry
        contestant = new Leaderboard({ email, rollNo, points, totalTime });
        await contestant.save();
      }
  
      // Automatically sort leaderboard after insertion
      const sortedLeaderboard = await Leaderboard.find().sort({ points: -1, totalTime: 1 });
  
      res.status(201).json({ message: "Leaderboard updated and sorted!", leaderboard: sortedLeaderboard });
    } catch (error) {
      console.error("Error updating leaderboard:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });
  
  // GET: Fetch Sorted Leaderboard
  router.get("/sortedLeaderboard", async (req, res) => {
    try {
      const leaderboard = await Leaderboard.find().sort({ points: -1, totalTime: 1 });
  
      res.status(200).json({ message: "Sorted leaderboard fetched successfully", leaderboard });
    } catch (error) {
      console.error("Error fetching sorted leaderboard:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

module.exports = router;
