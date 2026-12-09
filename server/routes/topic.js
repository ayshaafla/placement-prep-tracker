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
router.put("/:id/revise", auth, async (req, res) => {
  const topic = await Topic.findOne({ _id: req.params.id, user: req.userId });
  if (!topic) return res.status(404).json({ message: "Not found" });
  topic.revisions += 1;
  topic.lastRevised = new Date();
  await topic.save();
  res.json(topic);
});
router.put("/:id/notes", auth, async (req, res) => {
  const topic = await Topic.findOne({ _id: req.params.id, user: req.userId });
  if (!topic) return res.status(404).json({ message: "Not found" });
  if (typeof req.body.notes === "string") topic.notes = req.body.notes;
  if (typeof req.body.code === "string") topic.code = req.body.code;
  if (typeof req.body.material === "string") topic.material = req.body.material;
  await topic.save();
  res.json(topic);
});
router.post("/:id/entries", auth, async (req, res) => {
  const topic = await Topic.findOne({ _id: req.params.id, user: req.userId });
  if (!topic) return res.status(404).json({ message: "Not found" });
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ message: "Title required" });
  topic.entries.push({ title });
  await topic.save();
  res.json(topic);
});

router.put("/:id/entries/:eid", auth, async (req, res) => {
  const topic = await Topic.findOne({ _id: req.params.id, user: req.userId });
  if (!topic) return res.status(404).json({ message: "Not found" });
  const entry = topic.entries.id(req.params.eid);
  if (!entry) return res.status(404).json({ message: "Entry not found" });
  if (typeof req.body.notes === "string") entry.notes = req.body.notes;
  if (typeof req.body.code === "string") entry.code = req.body.code;
  if (typeof req.body.material === "string") entry.material = req.body.material;
  if (typeof req.body.sticky === "string") entry.sticky = req.body.sticky;
  await topic.save();
  res.json(topic);
});

router.delete("/:id/entries/:eid", auth, async (req, res) => {
  const topic = await Topic.findOne({ _id: req.params.id, user: req.userId });
  if (!topic) return res.status(404).json({ message: "Not found" });
  topic.entries.pull({ _id: req.params.eid });
  await topic.save();
  res.json(topic);
});
module.exports = router;