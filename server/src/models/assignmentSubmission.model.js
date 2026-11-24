import mongoose from "mongoose";

const submissionAttachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["file", "link"], default: "file" }
  },
  { _id: false }
);

const assignmentSubmissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
      index: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    body: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: ""
    },
    attachments: [submissionAttachmentSchema],
    status: {
      type: String,
      enum: ["submitted", "graded", "returned"],
      default: "submitted",
      index: true
    },
    score: {
      type: Number,
      min: 0,
      default: null
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: ""
    },
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    submittedAt: {
      type: Date,
      default: Date.now
    },
    gradedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

assignmentSubmissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

export const AssignmentSubmission = mongoose.model("AssignmentSubmission", assignmentSubmissionSchema);
