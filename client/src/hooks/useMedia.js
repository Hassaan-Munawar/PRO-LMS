import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { mediaService } from "../services/media.service";

export function useUploadMedia() {
  return useMutation({
    mutationFn: mediaService.upload,
    onSuccess(media) {
      toast.success(`${media.resourceType === "video" ? "Video" : "File"} uploaded successfully`);
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}
