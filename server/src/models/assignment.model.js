import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180
    },
    instructions: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000
    },
    dueAt: {
      type: Date,
      default: null
    },
    maxScore: {
      type: Number,
      min: 1,
      default: 100
    },
    attachments: [
      {
        url: { type: String, required: true },
        name: { type: String, required: true, trim: true },
        type: { type: String, enum: ["file", "link"], default: "file" }
      }
    ],
    isPublished: {
      type: Boolean,
      default: false,
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

export const Assignment = mongoose.model("Assignment", assignmentSchema);
