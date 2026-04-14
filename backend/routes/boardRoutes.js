const express = require("express");
const Board = require("../models/Board");

const router = express.Router();


router.post("/", async (req, res) => {
  const board = await Board.create(req.body);
  res.json(board);
});

router.get("/", async (req, res) => {
  const boards = await Board.find();
  res.json(boards);
});

module.exports = router;
