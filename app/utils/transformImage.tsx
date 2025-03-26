export function transformImage({
  imageUrl,
  transformString,
}: {
  imageUrl: string;
  transformString?: string;
}) {
  const UPLOAD_PATH = "/upload/";
  // If the image is hosted on Cloudinary, add the transformation string, if defined
  if (transformString && imageUrl?.includes(UPLOAD_PATH)) {
    return imageUrl
      .split(UPLOAD_PATH)
      .join(UPLOAD_PATH + transformString + "/");
  }
  return imageUrl;
}
