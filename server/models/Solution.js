const mongoose = require("mongoose");

const solutionSchema = new mongoose.Schema(
  {
    problem: { type: mongoose.Schema.Types.ObjectId, ref: "Problem", required: true, index: true },
    text: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
    suggestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    voters: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

solutionSchema.virtual("voteCount").get(function () {
  return this.voters ? this.voters.length : 0;
});

solutionSchema.set("toJSON", { virtuals: true });
solutionSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Solution", solutionSchema);
