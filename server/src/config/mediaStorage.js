import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const mediaRootDirectory = path.resolve(__dirname, "../../uploads");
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
