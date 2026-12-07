const express = require("express");
const auth = require("../middleware/auth");
const Topic = require("../models/Topic");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  const topics = await Topic.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json(topics);
});

router.post("/", auth, async (req, res) => {
  const { title, category } = req.body;
  const topic = await Topic.create({ user: req.userId, title, category });
  res.status(201).json(topic);
});

router.put("/:id/toggle", auth, async (req, res) => {
  const topic = await Topic.findOne({ _id: req.params.id, user: req.userId });
  if (!topic) return res.status(404).json({ message: "Not found" });
  topic.done = !topic.done;
  topic.doneAt = topic.done ? new Date() : null;
  await topic.save();
  res.json(topic);
});

router.delete("/:id", auth, async (req, res) => {
  await Topic.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ message: "Deleted" });
});

module.exports = router;