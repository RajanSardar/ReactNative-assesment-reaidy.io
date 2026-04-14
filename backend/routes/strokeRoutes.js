const express = require("express");
const Stroke = require("../models/Stroke");

const router = express.Router();

//TO SAVE THE STROKE
router.post("/", async (req, res) => {
  const stroke = await Stroke.create(req.body);
  res.json(stroke);
});

//GETS STROKES FOR BOARD
router.get("/:boardId", async (req, res) => {
  const strokes = await Stroke.find({
    boardId: req.params.boardId,
  }).sort({ createdAt: 1 });

  res.json(strokes);
});

//TO CLEAR BOARD
router.delete("/board/:boardId", async (req, res) => {
  await Stroke.deleteMany({ boardId: req.params.boardId });
  res.json({ success: true });
});

module.exports = router;
