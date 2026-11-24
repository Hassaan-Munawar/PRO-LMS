import mongoose from "mongoose";

const quizOptionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 300 },
    isCorrect: { type: Boolean, default: false }
  },
  { _id: true }
);

const quizQuestionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true, trim: true, maxlength: 1000 },
    type: {
      type: String,
      enum: ["single-choice", "multiple-choice"],
      default: "single-choice"
    },
    points: { type: Number, min: 1, default: 1 },
    options: {
      type: [quizOptionSchema],
      validate: {
        validator(options) {
          return options.length >= 2 && options.some((option) => option.isCorrect);
        },
        message: "Each quiz question requires at least two options and one correct answer"
      }
    },
    explanation: { type: String, trim: true, maxlength: 1000, default: "" },
    order: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

const quizSchema = new mongoose.Schema(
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
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    questions: [quizQuestionSchema],
    passingScorePercent: { type: Number, min: 1, max: 100, default: 70 },
    timeLimitMinutes: { type: Number, min: 0, default: 0 },
    maxAttempts: { type: Number, min: 1, default: 3 },
    isPublished: { type: Boolean, default: false, index: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

export const Quiz = mongoose.model("Quiz", quizSchema);
