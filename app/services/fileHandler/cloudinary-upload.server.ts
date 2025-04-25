import type { FileUpload } from "@mjackson/form-data-parser";
import {
  writeAsyncIterableToWritable,
  writeReadableStreamToWritable,
} from "@react-router/node";
import cloudinary from "cloudinary";
import { Writable } from "stream";

// Setup Cloudinary (v2 API)
cloudinary.v2.config({
  secure: true,
});

/**
 * Uploads a file to Cloudinary.
 *
 * @param data - The file data as an async iterable (e.g., from a file upload stream).
 * @param folder - The Cloudinary folder where the file will be stored.
 * @returns A promise that resolves with the Cloudinary upload result.
 *
 * Example usage in an action function:
 *
 * 1. Ensure the `<Form>` includes `enctype="multipart/form-data"`:
 *    ```
 *    <Form method="post" encType="multipart/form-data">
 *      <input type="file" name="attachment" />
 *      <input type="text" name="title" placeholder="Enter a title for the file" />
 *      <button type="submit">Upload</button>
 *    </Form>
 *    ```
 * 2. Define an upload handler function:
 *    ```
 *    const uploadHandler = async (fileUpload: FileUpload) => {
 *      if (fileUpload.fieldName === "attachment") {
 *        const uploadResult = await uploadAttachment(fileUpload, "attachments");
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
 * 4. Retrieve the uploaded file URL and other form data:
 *    ```
 *    const file = formData.get("attachment") as File | null;
 *    const title = formData.get("title") as string | null;
 *    if (!file) {
 *      throw new Response("No file uploaded", { status: 400 });
 *    }
 *    if (!title) {
 *      throw new Response("No title provided", { status: 400 });
 *    }
 *    ```
 *
 * 5. Save the file URL and title to the database:
 *    ```
 *    candidate.attachments = candidate.attachments || [];
 *    candidate.attachments.push({ title, file });
 *    await candidate.save();
 *    ```
 */
export async function uploadAttachment(data: FileUpload, folder: string) {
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

    writeReadableStreamToWritable(data.stream(), uploadStream).catch(reject);
  });
}

/**
 * Uploads an image to Cloudinary.
 *
 * @param data - The file data as an async iterable (e.g., from a file upload stream).
 * @param folder - The Cloudinary folder where the file will be stored.
 * @returns A promise that resolves with the Cloudinary upload result.
 *
 * Example usage in an action function:
 *
 * 1. Ensure the `<Form>` includes `enctype="multipart/form-data"`:
 *    ```
 *    <Form method="post" encType="multipart/form-data">
 *      <input type="file" name="image" />
 *      <input type="text" name="title" placeholder="Enter a title for the image" />
 *      <button type="submit">Upload</button>
 *    </Form>
 *    ```
 * 2. Define an upload handler function:
 *    ```
 *    const uploadHandler = async (fileUpload: FileUpload) => {
 *      if (fileUpload.fieldName === "image") {
 *        const uploadResult = await uploadImage(fileUpload, "images");
 *        return uploadResult.secure_url; // Return the uploaded image URL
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
 * 4. Retrieve the uploaded file URL and other form data:
 *    ```
 *    const file = formData.get("image") as File | null;
 *    const title = formData.get("title") as string | null;
 *    if (!file) {
 *      throw new Response("No file uploaded", { status: 400 });
 *    }
 *    if (!title) {
 *      throw new Response("No title provided", { status: 400 });
 *    }
 *    ```
 *
 * 5. Save the file URL and title to the database:
 *    ```
 *    candidate.images = candidate.images || [];
 *    candidate.images.push({ title, file });
 *    await candidate.save();
 *    ```
 */
export async function uploadImage(data: FileUpload, folder: string) {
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

    writeReadableStreamToWritable(data.stream(), uploadStream).catch(reject);
  });
}

/**
 * Uploads a video to Cloudinary.
 *
 * @param data - The file data as an async iterable (e.g., from a file upload stream).
 * @param folder - The Cloudinary folder where the file will be stored.
 * @returns A promise that resolves with the Cloudinary upload result.
 *
 * Example usage in an action function:
 *
 * 1. Ensure the `<Form>` includes `enctype="multipart/form-data"`:
 *    ```
 *    <Form method="post" encType="multipart/form-data">
 *      <input type="file" name="video" />
 *      <input type="text" name="title" placeholder="Enter a title for the video" />
 *      <button type="submit">Upload</button>
 *    </Form>
 *    ```
 * 2. Define an upload handler function:
 *    ```
 *    const uploadHandler = async (fileUpload: FileUpload) => {
 *      if (fileUpload.fieldName === "video") {
 *        const uploadResult = await uploadVideo(fileUpload, "videos");
 *        return uploadResult.secure_url; // Return the uploaded video URL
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
 * 4. Retrieve the uploaded file URL and other form data:
 *    ```
 *    const file = formData.get("video") as File | null;
 *    const title = formData.get("title") as string | null;
 *    if (!file) {
 *      throw new Response("No file uploaded", { status: 400 });
 *    }
 *    if (!title) {
 *      throw new Response("No title provided", { status: 400 });
 *    }
 *    ```
 *
 * 5. Save the file URL and title to the database:
 *    ```
 *    candidate.videos = candidate.videos || [];
 *    candidate.videos.push({ title, file });
 *    await candidate.save();
 *    ```
 */
export async function uploadVideo(data: FileUpload, folder: string) {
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

    writeReadableStreamToWritable(data.stream(), uploadStream).catch(reject);
  });
}
