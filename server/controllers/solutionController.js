const Solution = require("../models/Solution");
const Problem = require("../models/Problem");

exports.create = async (req, res) => {
  const { text } = req.body || {};
  if (!text || text.trim().length < 5) {
    return res.status(400).json({ message: "Solution must be at least 5 characters" });
  }
  const problem = await Problem.findById(req.params.problemId);
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const solution = await Solution.create({
    text,
    problem: problem._id,
    suggestedBy: req.user._id,
    voters: [],
  });
  const populated = await solution.populate("suggestedBy", "name email");
  res.status(201).json({ ...populated.toObject(), voteCount: 0 });
};

exports.vote = async (req, res) => {
  const solution = await Solution.findById(req.params.id);
  if (!solution) return res.status(404).json({ message: "Solution not found" });

  const userId = req.user._id;
  const idx = solution.voters.findIndex((v) => String(v) === String(userId));
  let action;
  if (idx >= 0) {
    solution.voters.splice(idx, 1);
    action = "removed";
  } else {
    solution.voters.push(userId);
    action = "added";
  }
  await solution.save();
  res.json({ id: solution._id, voteCount: solution.voters.length, action });
};

exports.remove = async (req, res) => {
  const solution = await Solution.findById(req.params.id);
  if (!solution) return res.status(404).json({ message: "Solution not found" });

  const isOwner = String(solution.suggestedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed" });

  const problem = await Problem.findById(solution.problem);
  if (problem && String(problem.selectedSolution) === String(solution._id)) {
    problem.selectedSolution = null;
    await problem.save();
  }

  await solution.deleteOne();
  res.json({ message: "Solution deleted" });
};
