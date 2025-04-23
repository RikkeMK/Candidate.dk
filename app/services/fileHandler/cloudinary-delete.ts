import cloudinary from "cloudinary";

export async function deleteFile(id, folder, type = "image") {
  return cloudinary.v2.uploader.destroy(`${folder ? folder + "/" : ""}${id}`, {
    resource_type: type,
    invalidate: true,
  });
}
