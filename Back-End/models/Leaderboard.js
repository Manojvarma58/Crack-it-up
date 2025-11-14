const mongoose = require("mongoose");

const leaderboardSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  rollNo: {
    type: String,
    required: true,
    unique: true,
  },
  points: {
    type: Number,
    required: true,
    default: 0,
  },
  totalTime: {
    type: Number, 
    required: true,
    default: 0,
  },
}, { timestamps: true });

module.exports = mongoose.model("Leaderboard", leaderboardSchema);
