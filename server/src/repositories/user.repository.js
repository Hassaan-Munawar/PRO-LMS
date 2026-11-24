import { User } from "../models/user.model.js";

export class UserRepository {
  create(payload) {
    return User.create(payload);
  }

  findById(id, projection = "") {
    return User.findById(id).select(projection);
  }

  findByEmail(email, projection = "") {
    return User.findOne({ email: email.toLowerCase() }).select(projection);
  }

  findByVerificationToken(tokenHash) {
    return User.findOne({
      emailVerificationToken: tokenHash,
      emailVerificationExpires: { $gt: new Date() }
    }).select("+emailVerificationToken +emailVerificationExpires");
  }

  findByPasswordResetToken(tokenHash) {
    return User.findOne({
      passwordResetToken: tokenHash,
      passwordResetExpires: { $gt: new Date() }
    }).select("+passwordResetToken +passwordResetExpires");
  }

  findByRefreshTokenHash(tokenHash) {
    return User.findOne({ "refreshTokens.tokenHash": tokenHash }).select("+refreshTokens");
  }

  updateById(id, payload) {
    return User.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  }

  save(user) {
    return user.save();
  }
}

export const userRepository = new UserRepository();
