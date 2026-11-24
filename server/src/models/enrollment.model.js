import mongoose from "mongoose";

const completedLessonSchema = new mongoose.Schema(
  {
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    completedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ["active", "completed", "refunded", "suspended"],
      default: "active",
      index: true
    },
    progressPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    completedLessons: [completedLessonSchema],
    lastAccessedLesson: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    completedAt: Date,
    certificateIssuedAt: Date
  },
  { timestamps: true }
);

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

export const Enrollment = mongoose.model("Enrollment", enrollmentSchema);
