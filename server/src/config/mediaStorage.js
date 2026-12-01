import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

export const mediaRootDirectory = isServerless
  ? path.join(os.tmpdir(), "prolms-uploads")
  : path.resolve(__dirname, "../../uploads");
export const temporaryUploadDirectory = path.join(mediaRootDirectory, ".tmp");

export function normalizeMediaFolder(folder = "prolms") {
  const segments = String(folder)
    .split(/[\\/]+/)
    .map((segment) => segment.trim())
    .filter((segment) => segment && segment !== "." && segment !== "..")
    .map((segment) => segment.replace(/[^a-zA-Z0-9_-]/g, "-"))
    .filter(Boolean);

  return segments.length ? segments.join("/") : "prolms";
}

export function resolveMediaDirectory(folder) {
  const normalizedFolder = normalizeMediaFolder(folder);
  const directory = path.resolve(mediaRootDirectory, normalizedFolder);

  if (!directory.startsWith(`${mediaRootDirectory}${path.sep}`)) {
    throw new Error("Invalid media folder");
  }

  return { directory, normalizedFolder };
}
