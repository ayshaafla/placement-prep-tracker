const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  category: { type: String, default: "DSA" },
  done: { type: Boolean, default: false },
  doneAt: Date,
}, { timestamps: true });

module.exports = mongoose.model("Topic", topicSchema);