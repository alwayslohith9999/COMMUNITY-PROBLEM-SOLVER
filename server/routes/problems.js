const router = require("express").Router();
const ctrl = require("../controllers/problemController");
const solutionsCtrl = require("../controllers/solutionController");
const commentsCtrl = require("../controllers/commentController");
const { protect } = require("../middleware/auth");

router.get("/stats", ctrl.stats);
router.get("/", ctrl.list);
router.post("/", protect, ctrl.create);
router.get("/:id", ctrl.detail);
router.delete("/:id", protect, ctrl.remove);
router.patch("/:id/status", protect, ctrl.updateStatus);
router.patch("/:id/select-solution", protect, ctrl.selectSolution);

router.post("/:problemId/solutions", protect, solutionsCtrl.create);
router.post("/:problemId/comments", protect, commentsCtrl.create);

module.exports = router;
