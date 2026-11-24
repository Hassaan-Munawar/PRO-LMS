import { apiClient } from "../lib/apiClient";

export const mediaService = {
  async upload({ file, folder = "prolms" }) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const response = await apiClient.post("/media", formData);
    return response.data.data.media;
  }
};
