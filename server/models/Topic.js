const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  category: { type: String, default: "DSA" },
  done: { type: Boolean, default: false },
  doneAt: Date,revisions: { type: Number, default: 0 },
  lastRevised: Date,
  notes: { type: String, default: "" },
  code: { type: String, default: "" },
  material: { type: String, default: "" },
  entries: [{
    title: String,
    notes: { type: String, default: "" },
    code: { type: String, default: "" },
    material: { type: String, default: "" },
    sticky: { type: String, default: "" },
  }],
}, { timestamps: true });


module.exports = mongoose.model("Topic", topicSchema);