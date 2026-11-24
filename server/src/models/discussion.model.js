import mongoose from "mongoose";

const discussionReplySchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },
    isAcceptedAnswer: {
      type: Boolean,
      default: false
    },
    editedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const discussionSchema = new mongoose.Schema(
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
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000
    },
    replies: [discussionReplySchema],
    isPinned: {
      type: Boolean,
      default: false,
      index: true
    },
    isLocked: {
      type: Boolean,
      default: false,
      index: true
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: true }
);

discussionSchema.index({ course: 1, isPinned: -1, lastActivityAt: -1 });
discussionSchema.index({ title: "text", body: "text", "replies.body": "text" });

export const Discussion = mongoose.model("Discussion", discussionSchema);
