import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";

const isConfigured = Boolean(
  env.MEDIA_STORAGE !== "local" &&
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

export { cloudinary };
export const cloudinaryConfigured = isConfigured;
