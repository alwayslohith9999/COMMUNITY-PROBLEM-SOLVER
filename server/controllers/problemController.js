const Problem = require("../models/Problem");
const Solution = require("../models/Solution");
const Comment = require("../models/Comment");

exports.list = async (req, res) => {
  const { q, status, category, sort = "recent", mine } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (q) filter.$text = { $search: q };
  if (mine === "true" && req.user) filter.postedBy = req.user._id;

  const sortOption = sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

  const problems = await Problem.find(filter)
    .populate("postedBy", "name email")
    .sort(sortOption)
    .lean();

  const ids = problems.map((p) => p._id);
  const counts = await Solution.aggregate([
    { $match: { problem: { $in: ids } } },
    { $group: { _id: "$problem", count: { $sum: 1 }, votes: { $sum: { $size: "$voters" } } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c]));

  res.json(
    problems.map((p) => ({
      ...p,
      solutionCount: map.get(String(p._id))?.count || 0,
      totalVotes: map.get(String(p._id))?.votes || 0,
    }))
  );
};

exports.create = async (req, res) => {
  const { title, description, location, category } = req.body || {};
  if (!title || !description || !location) {
    return res.status(400).json({ message: "Title, description and location are required" });
  }
  const problem = await Problem.create({
    title,
    description,
    location,
    category,
    postedBy: req.user._id,
    tracking: [{ status: "Reported", note: "Issue posted by citizen.", updatedBy: req.user._id }],
  });
  const populated = await problem.populate("postedBy", "name email");
  res.status(201).json(populated);
};

exports.detail = async (req, res) => {
  const problem = await Problem.findById(req.params.id)
    .populate("postedBy", "name email")
    .populate("tracking.updatedBy", "name email")
    .populate("selectedSolution");

  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const solutions = await Solution.find({ problem: problem._id })
    .populate("suggestedBy", "name email")
    .sort({ createdAt: -1 })
    .lean();

  const comments = await Comment.find({ problem: problem._id })
    .populate("author", "name email")
    .sort({ createdAt: 1 })
    .lean();

  const decorated = solutions
    .map((s) => ({ ...s, voteCount: (s.voters || []).length }))
    .sort((a, b) => b.voteCount - a.voteCount);

  res.json({ problem, solutions: decorated, comments });
};

exports.updateStatus = async (req, res) => {
  const { status, note } = req.body || {};
  const allowed = ["Reported", "Acknowledged", "In Progress", "Resolved", "Rejected"];
  if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status" });

  const problem = await Problem.findById(req.params.id);
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const isOwner = String(problem.postedBy) === String(req.user._id);
  const isAuthority = ["authority", "admin"].includes(req.user.role);
  if (!isOwner && !isAuthority) return res.status(403).json({ message: "Not allowed to update this problem" });

  problem.status = status;
  problem.tracking.push({ status, note, updatedBy: req.user._id });
  await problem.save();

  const updated = await Problem.findById(problem._id)
    .populate("postedBy", "name email")
    .populate("tracking.updatedBy", "name email");

  res.json(updated);
};

exports.selectSolution = async (req, res) => {
  const { solutionId } = req.body || {};
  const problem = await Problem.findById(req.params.id);
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const isOwner = String(problem.postedBy) === String(req.user._id);
  const isAuthority = ["authority", "admin"].includes(req.user.role);
  if (!isOwner && !isAuthority) return res.status(403).json({ message: "Only the reporter or authorities can mark a solution" });

  if (solutionId) {
    const solution = await Solution.findOne({ _id: solutionId, problem: problem._id });
    if (!solution) return res.status(404).json({ message: "Solution not found for this problem" });
    problem.selectedSolution = solution._id;
    if (problem.status === "Reported") {
      problem.status = "Acknowledged";
      problem.tracking.push({
        status: "Acknowledged",
        note: "Community-selected solution marked for implementation.",
        updatedBy: req.user._id,
      });
    }
  } else {
    problem.selectedSolution = null;
  }
  await problem.save();

  const updated = await Problem.findById(problem._id)
    .populate("postedBy", "name email")
    .populate("tracking.updatedBy", "name email")
    .populate("selectedSolution");

  res.json(updated);
};

exports.remove = async (req, res) => {
  const problem = await Problem.findById(req.params.id);
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const isOwner = String(problem.postedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed" });

  await Solution.deleteMany({ problem: problem._id });
  await Comment.deleteMany({ problem: problem._id });
  await problem.deleteOne();
  res.json({ message: "Problem deleted" });
};

exports.stats = async (_req, res) => {
  const [total, byStatus, byCategory] = await Promise.all([
    Problem.countDocuments(),
    Problem.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Problem.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  const totalSolutions = await Solution.countDocuments();
  res.json({ total, totalSolutions, byStatus, byCategory });
};
