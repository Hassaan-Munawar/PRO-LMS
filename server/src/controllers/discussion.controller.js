import { discussionService } from "../services/discussion.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function createDiscussion(req, res) {
  const discussion = await discussionService.createDiscussion(req.user, req.validated.body);

  return sendCreated(res, {
    message: "Discussion created successfully",
    data: { discussion }
  });
}

export async function listCourseDiscussions(req, res) {
  const result = await discussionService.listCourseDiscussions(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Discussions retrieved successfully",
    data: { discussions: result.discussions },
    meta: result.meta
  });
}

export async function replyToDiscussion(req, res) {
  const discussion = await discussionService.reply(req.user, req.validated.params.discussionId, req.validated.body);

  return sendCreated(res, {
    message: "Discussion reply created successfully",
    data: { discussion }
  });
}

export async function moderateDiscussion(req, res) {
  const discussion = await discussionService.moderate(req.user, req.validated.params.discussionId, req.validated.body);

  return sendSuccess(res, {
    message: "Discussion updated successfully",
    data: { discussion }
  });
}
