const router = require("express").Router();
const ctrl = require("../controllers/solutionController");
const { protect } = require("../middleware/auth");

router.post("/:id/vote", protect, ctrl.vote);
router.delete("/:id", protect, ctrl.remove);

module.exports = router;
