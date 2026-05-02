const Comment = require("../models/Comment");
const Problem = require("../models/Problem");

exports.create = async (req, res) => {
  const { text } = req.body || {};
  if (!text || !text.trim()) return res.status(400).json({ message: "Comment cannot be empty" });

  const problem = await Problem.findById(req.params.problemId);
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const comment = await Comment.create({ text: text.trim(), problem: problem._id, author: req.user._id });
  const populated = await comment.populate("author", "name email");
  res.status(201).json(populated);
};

exports.remove = async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) return res.status(404).json({ message: "Comment not found" });

  const isAuthor = String(comment.author) === String(req.user._id);
  if (!isAuthor && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed" });

  await comment.deleteOne();
  res.json({ message: "Comment deleted" });
};
