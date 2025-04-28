import cloudinary from "cloudinary";

export async function deleteFile(
  id: string,
  folder: string,
  type: string = "image",
) {
  return cloudinary.v2.uploader.destroy(`${folder ? folder + "/" : ""}${id}`, {
    resource_type: type,
    invalidate: true,
  });
}
