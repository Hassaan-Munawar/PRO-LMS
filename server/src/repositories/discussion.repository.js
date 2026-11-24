import { Discussion } from "../models/discussion.model.js";

export class DiscussionRepository {
  create(payload) {
    return Discussion.create(payload);
  }

  findById(id) {
    return Discussion.findById(id).populate("author replies.author", "name avatar role");
  }

  findByCourse(courseId, options = {}) {
    const { page = 1, limit = 20, search } = options;
    const query = { course: courseId };

    if (search) {
      query.$text = { $search: search };
    }

    return Discussion.find(query)
      .populate("author", "name avatar role")
      .sort("-isPinned -lastActivityAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByCourse(courseId, search = "") {
    const query = { course: courseId };

    if (search) {
      query.$text = { $search: search };
    }

    return Discussion.countDocuments(query);
  }

  save(discussion) {
    return discussion.save();
  }
}

export const discussionRepository = new DiscussionRepository();
