const express = require("express");
const Stroke = require("../models/Stroke");

const router = express.Router();

// Save stroke
router.post("/", async (req, res) => {
  const stroke = await Stroke.create(req.body);
  res.json(stroke);
});

// Get strokes for board
router.get("/:boardId", async (req, res) => {
  const strokes = await Stroke.find({
    boardId: req.params.boardId,
  }).sort({ createdAt: 1 });

  res.json(strokes);
});

// Delete strokes for board (CLEAR)
router.delete("/board/:boardId", async (req, res) => {
  await Stroke.deleteMany({ boardId: req.params.boardId });
  res.json({ success: true });
});

module.exports = router;
