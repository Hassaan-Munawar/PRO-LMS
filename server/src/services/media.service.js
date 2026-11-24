import { createReadStream } from "node:fs";
import { mkdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { cloudinary, cloudinaryConfigured } from "../config/cloudinary.js";
import { normalizeMediaFolder, resolveMediaDirectory } from "../config/mediaStorage.js";
import { ApiError } from "../utils/apiError.js";

function uploadStream(filePath, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(result);
    });

    createReadStream(filePath).on("error", reject).pipe(stream);
  });
}

function resourceType(mimeType) {
  if (mimeType.startsWith("video/")) {
    return "video";
  }

  if (mimeType.startsWith("image/")) {
    return "image";
  }

  return "raw";
}

function extensionForMimeType(mimeType) {
  return {
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "application/pdf": ".pdf"
  }[mimeType] || "";
}

function publicUrl(origin, normalizedFolder, filename) {
  const pathname = ["uploads", ...normalizedFolder.split("/"), filename].map(encodeURIComponent).join("/");
  return new URL(`/${pathname}`, origin).toString();
}

export class MediaService {
  async upload(file, folder = "prolms", origin) {
    if (!file) {
      throw ApiError.badRequest("A file is required");
    }

    const normalizedFolder = normalizeMediaFolder(folder);

    if (!cloudinaryConfigured) {
      return this.uploadLocally(file, normalizedFolder, origin);
    }

    try {
      const result = await uploadStream(file.path, {
        folder: normalizedFolder,
        resource_type: resourceType(file.mimetype),
        use_filename: true,
        unique_filename: true
      });

      return {
        url: result.secure_url,
        publicId: result.public_id,
        provider: "cloudinary",
        resourceType: result.resource_type,
        format: result.format,
        bytes: result.bytes,
        width: result.width,
        height: result.height,
        duration: result.duration
      };
    } finally {
      await rm(file.path, { force: true });
    }
  }

  async uploadLocally(file, folder, origin) {
    if (!origin) {
      throw ApiError.badRequest("A public upload origin is required");
    }

    const { directory, normalizedFolder } = resolveMediaDirectory(folder);
    const extension = path.extname(file.originalname).toLowerCase() || extensionForMimeType(file.mimetype);
    const filename = `${Date.now()}-${randomUUID()}${extension}`;
    const destination = path.join(directory, filename);

    try {
      await mkdir(directory, { recursive: true });
      await rename(file.path, destination);
    } catch (error) {
      await rm(file.path, { force: true });
      throw error;
    }

    return {
      url: publicUrl(origin, normalizedFolder, filename),
      publicId: `${normalizedFolder}/${filename}`,
      provider: "local",
      resourceType: resourceType(file.mimetype),
      format: extension.replace(".", ""),
      bytes: file.size,
      width: null,
      height: null,
      duration: null
    };
  }
}

export const mediaService = new MediaService();
