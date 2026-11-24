import { Course } from "../models/course.model.js";

// Public catalog responses retain the curriculum outline but never expose
// lesson media URLs or downloadable resource URLs. Enrolled learners receive
// the complete course through the enrollment repository instead.
const PUBLIC_COURSE_PROJECTION = "-sections.lessons.video -sections.lessons.resources";

export class CourseRepository {
  create(payload) {
    return Course.create(payload);
  }

  findById(id) {
    return Course.findById(id).populate("category instructor", "name slug email avatar");
  }

  findBySlug(slug) {
    return Course.findOne({ slug }).populate("category instructor", "name slug email avatar");
  }

  findPublishedBySlug(slug) {
    return Course.findOne({ slug, status: "published" })
      .select(PUBLIC_COURSE_PROJECTION)
      .populate("category instructor", "name slug email avatar");
  }

  findPublished(filters = {}, options = {}) {
    const { page = 1, limit = 12, sort = "-publishedAt" } = options;
    const query = { ...filters, status: "published" };

    return Course.find(query)
      .select(PUBLIC_COURSE_PROJECTION)
      .populate("category instructor", "name slug email avatar")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);
  }

  findByInstructor(instructorId, options = {}) {
    const { page = 1, limit = 12, status, sort = "-updatedAt" } = options;
    const query = { instructor: instructorId };

    if (status) {
      query.status = status;
    }

    return Course.find(query)
      .populate("category instructor", "name slug email avatar")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByInstructor(instructorId, status) {
    const query = { instructor: instructorId };

    if (status) {
      query.status = status;
    }

    return Course.countDocuments(query);
  }

  findByIdForInstructor(id, instructorId) {
    return Course.findOne({ _id: id, instructor: instructorId }).populate("category instructor", "name slug email avatar");
  }

  countPublished(filters = {}) {
    return Course.countDocuments({ ...filters, status: "published" });
  }

  save(course) {
    return course.save();
  }
}

export const courseRepository = new CourseRepository();
