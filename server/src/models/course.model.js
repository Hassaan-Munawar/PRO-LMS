import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    durationSeconds: { type: Number, min: 0, default: 0 },
    video: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
      provider: { type: String, enum: ["cloudinary", "external", "local", "none"], default: "none" }
    },
    resources: [
      {
        title: { type: String, required: true, trim: true, maxlength: 120 },
        url: { type: String, required: true },
        type: { type: String, enum: ["pdf", "link", "file"], default: "link" }
      }
    ],
    isPreview: { type: Boolean, default: false },
    order: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

const sectionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    order: { type: Number, required: true, min: 0 },
    lessons: [lessonSchema]
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    subtitle: { type: String, trim: true, maxlength: 220, default: "" },
    description: { type: String, required: true, trim: true, maxlength: 10000 },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "all-levels"],
      default: "all-levels",
      index: true
    },
    language: { type: String, default: "en", lowercase: true, trim: true },
    price: { type: Number, min: 0, default: 0 },
    compareAtPrice: { type: Number, min: 0, default: 0 },
    currency: { type: String, default: "USD", uppercase: true, trim: true },
    status: {
      type: String,
      enum: ["draft", "review", "published", "archived"],
      default: "draft",
      index: true
    },
    thumbnail: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" }
    },
    promoVideo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" }
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    outcomes: [{ type: String, trim: true, maxlength: 180 }],
    requirements: [{ type: String, trim: true, maxlength: 180 }],
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 40 }],
    sections: [sectionSchema],
    ratingAverage: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
    enrollmentCount: { type: Number, min: 0, default: 0 },
    publishedAt: Date
  },
  { timestamps: true }
);

courseSchema.index({ title: "text", subtitle: "text", description: "text", tags: "text" });

export const Course = mongoose.model("Course", courseSchema);
