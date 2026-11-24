import { profileService } from "../services/profile.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function getMe(req, res) {
  return sendSuccess(res, {
    message: "Profile retrieved successfully",
    data: { user: profileService.getMe(req.user) }
  });
}

export async function updateProfile(req, res) {
  const user = await profileService.updateProfile(req.user, req.validated.body);

  return sendSuccess(res, {
    message: "Profile updated successfully",
    data: { user }
  });
}

export async function changePassword(req, res) {
  await profileService.changePassword(req.user, req.validated.body);

  return sendSuccess(res, {
    message: "Password changed successfully"
  });
}
