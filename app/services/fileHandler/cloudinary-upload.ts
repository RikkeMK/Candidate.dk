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

export async function uploadAttachment(
  data: AsyncIterable<Uint8Array>,
  folder: string,
) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.v2.uploader.upload_stream(
      {
        folder,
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
