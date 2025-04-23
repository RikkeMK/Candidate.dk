import cloudinary from "cloudinary";
import { Writable } from "stream";

// Setup Cloudinary (v2 API)
cloudinary.v2.config({
  secure: true,
});

// Helper to pipe an async iterable to a writable (like Cloudinary upload_stream)
async function pipeAsyncIterableToWritable(
  iterable: AsyncIterable<Uint8Array>,
  writable: Writable,
) {
  for await (const chunk of iterable) {
    if (!writable.write(chunk)) {
      await new Promise((resolve) => writable.once("drain", resolve));
    }
  }
  writable.end();
}

/**
 * Uploads a file to Cloudinary.
 *
 * @param data - The file data as an async iterable (e.g., from a file upload stream).
 * @param folder - The Cloudinary folder where the file will be stored.
 * @returns A promise that resolves with the Cloudinary upload result.
 *
 * Example usage in an action function (like in `edit-attachments.tsx`):
 *
 * 1. Ensure the `<Form>` includes `enctype="multipart/form-data"`:
 *    ```
 *    <Form method="post" encType="multipart/form-data">
 *      <input type="file" name="attachment" />
 *      <button type="submit">Upload</button>
 *    </Form>
 *    ```
 * 2. Define an upload handler function:
 *    ```
 *    const uploadHandler = async (fileUpload: FileUpload) => {
 *      if (fileUpload.fieldName === "attachment") {
 *        const stream = fileUpload.stream(); // Get the file stream
 *        const uploadResult = await uploadAttachment(stream, "attachments"); <-- "ATTACHMENTS" TO MATCH THE FOLDER YOU INTEND TO UPLOAD TO, (attachments, covers, videos, avatars, projects, companyImages) ask race, dob, or tomme if you don't know lol
 *        return uploadResult.secure_url; // Return the uploaded file URL
 *      }
 *    };
 *    ```
 *
 * 3. Parse the form data using `parseFormData`:
 *    ```
 *    import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
 *    const formData = await parseFormData(request, uploadHandler);
 *    ```
 *
 * 4. Retrieve the uploaded file URL from the form data:
 *    ```
 *    const file = formData.get("attachment") as File | null;
 *    if (!file) {
 *      throw new Response("No file uploaded", { status: 400 });
 *    }
 *    ```
 *
 * 5. Save the file URL to the database or perform other actions:
 *    ```
 *    candidate.attachments.push({ title, file });
 *    await candidate.save();
 *    ```
 */
export async function uploadAttachment(
  data: AsyncIterable<Uint8Array>,
  folder: string,
) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.v2.uploader.upload_stream(
      {
        folder: folder,
        allowed_formats: ["pdf"],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );

    pipeAsyncIterableToWritable(data, uploadStream).catch(reject);
  });
}

export async function uploadImage(
  data: AsyncIterable<Uint8Array>,
  folder: string,
) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.v2.uploader.upload_stream(
      {
        folder: folder,
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );

    pipeAsyncIterableToWritable(data, uploadStream).catch(reject);
  });
}

export async function uploadVideo(
  data: AsyncIterable<Uint8Array>,
  folder: string,
) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.v2.uploader.upload_stream(
      {
        resource_type: "video",
        folder: folder,
        allowed_formats: ["mp4", "mov", "avi", "wmv", "flv", "mkv", "webm"],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );

    pipeAsyncIterableToWritable(data, uploadStream).catch(reject);
  });
}
