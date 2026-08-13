const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    filename: {
      type: String,
      required: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    fileSizeBytes: {
      type: Number,
      default: 0,
    },
    orderIndex: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

noteSchema.index({ subject: 1, orderIndex: 1 });

module.exports = mongoose.model("Note", noteSchema);
