import { categoryRepository } from "../repositories/category.repository.js";
import { courseRepository } from "../repositories/course.repository.js";
import { ApiError } from "../utils/apiError.js";

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function buildCourseFilters(query) {
  const filters = {};

  if (query.category) {
    filters.category = query.category;
  }

  if (query.level) {
    filters.level = query.level;
  }

  if (query.search) {
    filters.$text = { $search: query.search };
  }

  if (query.priceType === "free") {
    filters.price = 0;
  } else if (query.priceType === "paid") {
    filters.price = { $gt: 0 };
  }

  if (query.minRating) {
    filters.ratingAverage = { $gte: Number(query.minRating) };
  }

  return filters;
}

function sameId(left, right) {
  return String(left) === String(right);
}

export class CatalogService {
  async listCategories() {
    return categoryRepository.findActive();
  }

  async createCategory(payload) {
    const slug = payload.slug || slugify(payload.name);
    const existing = await categoryRepository.findBySlug(slug);

    if (existing) {
      throw ApiError.conflict("A category with this slug already exists");
    }

    return categoryRepository.create({
      ...payload,
      slug
    });
  }

  async updateCategory(categoryId, payload) {
    const category = await categoryRepository.findById(categoryId);
    if (!category) {
      throw ApiError.notFound("Category not found");
    }
    if (payload.name && !payload.slug) {
      payload.slug = slugify(payload.name);
    }
    return categoryRepository.update(categoryId, payload);
  }

  async deleteCategory(categoryId) {
    const category = await categoryRepository.findById(categoryId);
    if (!category) {
      throw ApiError.notFound("Category not found");
    }
    await categoryRepository.delete(categoryId);
    return { id: categoryId };
  }

  async listPublishedCourses(query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 12), 50);
    const filters = buildCourseFilters(query);
    const [courses, total] = await Promise.all([
      courseRepository.findPublished(filters, { page, limit, sort: query.sort || "-publishedAt" }),
      courseRepository.countPublished(filters)
    ]);

    return {
      courses,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getCourseBySlug(slug) {
    const course = await courseRepository.findPublishedBySlug(slug);

    if (!course) {
      throw ApiError.notFound("Course not found");
    }

    return course;
  }

  async listMyCourses(instructor, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 12), 50);
    const options = {
      page,
      limit,
      status: query.status,
      sort: query.sort || "-updatedAt"
    };
    const [courses, total] = await Promise.all([
      courseRepository.findByInstructor(instructor.id, options),
      courseRepository.countByInstructor(instructor.id, query.status)
    ]);

    return {
      courses,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async createCourse(payload, instructor) {
    const category = await categoryRepository.findById(payload.category);

    if (!category || !category.isActive) {
      throw ApiError.badRequest("Category is invalid or inactive");
    }

    const slug = payload.slug || slugify(payload.title);
    const existing = await courseRepository.findBySlug(slug);

    if (existing) {
      throw ApiError.conflict("A course with this slug already exists");
    }

    return courseRepository.create({
      ...payload,
      slug,
      instructor: instructor.id,
      publishedAt: payload.status === "published" ? new Date() : undefined
    });
  }

  async updateCourse(courseId, payload, actor) {
    const course = actor.role === "admin"
      ? await courseRepository.findById(courseId)
      : await courseRepository.findByIdForInstructor(courseId, actor.id);

    if (!course) {
      throw ApiError.notFound("Course not found");
    }

    if (payload.category) {
      const category = await categoryRepository.findById(payload.category);

      if (!category || !category.isActive) {
        throw ApiError.badRequest("Category is invalid or inactive");
      }
    }

    if (payload.slug && payload.slug !== course.slug) {
      const existing = await courseRepository.findBySlug(payload.slug);

      if (existing && !sameId(existing.id || existing._id, course.id || course._id)) {
        throw ApiError.conflict("A course with this slug already exists");
      }
    }

    const wasPublished = course.status === "published";
    Object.assign(course, payload);

    if (payload.status === "published" && !wasPublished) {
      course.publishedAt = new Date();
    } else if (payload.status && payload.status !== "published" && wasPublished) {
      course.publishedAt = undefined;
    }

    return courseRepository.save(course);
  }
}

export const catalogService = new CatalogService();
