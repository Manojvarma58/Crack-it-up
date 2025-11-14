const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
  expectedOutput: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Question", QuestionSchema);
