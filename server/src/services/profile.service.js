import { userRepository } from "../repositories/user.repository.js";
import { ApiError } from "../utils/apiError.js";

export class ProfileService {
  getMe(user) {
    return user;
  }

  async updateProfile(user, payload) {
    const updatedUser = await userRepository.updateById(user.id, {
      name: payload.name,
      bio: payload.bio,
      avatar: payload.avatar
    });

    if (!updatedUser) {
      throw ApiError.notFound("User not found");
    }

    return updatedUser;
  }

  async changePassword(user, payload) {
    const account = await userRepository.findById(user.id, "+password +refreshTokens");

    if (!account || !(await account.comparePassword(payload.currentPassword))) {
      throw ApiError.unauthorized("Current password is incorrect");
    }

    account.password = payload.newPassword;
    account.refreshTokens = [];
    await userRepository.save(account);
  }
}

export const profileService = new ProfileService();
