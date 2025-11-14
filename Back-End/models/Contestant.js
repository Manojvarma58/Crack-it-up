const mongoose = require("mongoose");

const ContestantSchema = new mongoose.Schema({
  email: { type: String, required: true},
  rollNo: { type: String, required: true,unique: true },
  branch: { type: String, required: true },
  section: { type: String, required: true },
  start: {type:Boolean,required:true},
  end: {type:Boolean,required:true},
  solutions: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
      answer:{type: String},
      attempts: { type: Number, default: 1 },
    }
  ],
  points:{
    type:Number,
    required:true,
    default:0
  },
  totalTime: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model("Contestant", ContestantSchema);
