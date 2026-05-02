const mongoose = require("mongoose");

const trackingUpdateSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["Reported", "Acknowledged", "In Progress", "Resolved", "Rejected"],
      required: true,
    },
    note: { type: String, trim: true, maxlength: 500 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const problemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 140 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 4000 },
    location: { type: String, required: true, trim: true, maxlength: 200 },
    category: {
      type: String,
      enum: ["Roads", "Water", "Waste", "Electricity", "Safety", "Public Infrastructure", "Other"],
      default: "Other",
    },
    status: {
      type: String,
      enum: ["Reported", "Acknowledged", "In Progress", "Resolved", "Rejected"],
      default: "Reported",
    },
    selectedSolution: { type: mongoose.Schema.Types.ObjectId, ref: "Solution", default: null },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tracking: { type: [trackingUpdateSchema], default: [] },
  },
  { timestamps: true }
);

problemSchema.index({ title: "text", description: "text", location: "text" });

module.exports = mongoose.model("Problem", problemSchema);
