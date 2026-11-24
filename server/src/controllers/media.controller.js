import { mediaService } from "../services/media.service.js";
import { sendCreated } from "../utils/apiResponse.js";

export async function uploadMedia(req, res) {
  const origin = `${req.protocol}://${req.get("host")}`;
  const media = await mediaService.upload(req.file, req.validated.body.folder, origin);

  return sendCreated(res, {
    message: "Media uploaded successfully",
    data: { media }
  });
}
