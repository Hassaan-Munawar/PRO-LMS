import { Discussion } from "../models/discussion.model.js";

function buildCourseDiscussionQuery(courseId, search = "") {
  const query = { course: courseId };
  const trimmed = String(search || "").trim();

  if (trimmed) {
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = { $regex: escaped, $options: "i" };
    query.$or = [
      { title: pattern },
      { body: pattern },
      { "replies.body": pattern }
    ];
  }

  return query;
}

export class DiscussionRepository {
  async create(payload) {
    const discussion = await Discussion.create(payload);
    return discussion.populate("author replies.author", "name avatar role");
  }

  findById(id) {
    return Discussion.findById(id).populate("author replies.author", "name avatar role");
  }

  findByCourse(courseId, options = {}) {
    const { page = 1, limit = 50, search } = options;
    const query = buildCourseDiscussionQuery(courseId, search);

    return Discussion.find(query)
      .populate("author replies.author", "name avatar role")
      .sort("-isPinned -lastActivityAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByCourse(courseId, search = "") {
    const query = buildCourseDiscussionQuery(courseId, search);
    return Discussion.countDocuments(query);
  }

  async save(discussion) {
    const saved = await discussion.save();
    return saved.populate("author replies.author", "name avatar role");
  }
}

export const discussionRepository = new DiscussionRepository();
