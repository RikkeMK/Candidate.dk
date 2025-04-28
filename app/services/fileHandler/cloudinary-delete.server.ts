import cloudinary from "cloudinary";

/**
 * Deletes a file from Cloudinary.
 *
 * @param id - The public ID of the file to delete.
 * @param folder - The Cloudinary folder where the file is stored.
 * @param type - The resource type of the file. Defaults to "image". Other options include "video" and "raw".
 * @returns A promise that resolves with the Cloudinary deletion result.
 *
 * Example usage in an action function:
 *
 * 1. Import the deleteFile function:
 *    ```
 *    import { deleteFile } from "~/services/fileHandler/cloudinary-delete.server";
 *    ```
 *
 * 2. Call the function with the file ID and folder:
 *    ```
 *    const result = await deleteFile("filename", "folder");
 *    ```
 *
 * 3. For non-image files, specify the type:
 *    ```
 *    // Delete a video
 *    const videoResult = await deleteFile("video_filename", "videos", "video");
 *
 *    // Delete a PDF
 *    const pdfResult = await deleteFile("pdf_filename", "attachments", "raw");
 *    ```
 *
 * 4. Check the result:
 *    ```
 *    if (result.result === "ok") {
 *      // File deleted successfully
 *    } else {
 *      // Handle error
 *    }
 *    ```
 */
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
