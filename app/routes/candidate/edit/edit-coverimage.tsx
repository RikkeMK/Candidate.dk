import {
  useNavigate,
  Form,
  redirect,
  useActionData,
  useLoaderData,
} from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { useState } from "react";
import { requireCandidate } from "~/services/auth.server";
import { ImageIcon } from "lucide-react";
import User from "~/db/models/User";
import type { Route } from "./+types/edit-coverimage";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import { uploadImage } from "~/services/fileHandler/cloudinary-upload.server";
import { deleteFile } from "~/services/fileHandler/cloudinary-delete.server";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCandidate(request);
  if (!user) return redirect("/signin");
  return { user };
}
// ...existing code...

export default function EditCoverImage({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData;
  const navigate = useNavigate();
  const [fileName, setFileName] = useState<string | null>(null);
  const actionData = useActionData<{ errors?: { message?: string } }>();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) setFileName(e.target.files[0].name);
    else setFileName(null);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && navigate("/my-profile")}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Cover Image</DialogTitle>
        </DialogHeader>

        <div className="mb-6">
          <div className="relative h-40 w-full overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
            {user.cover ? (
              <img
                src={user.cover}
                alt="Current cover"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageIcon className="h-16 w-16 text-gray-400" />
              </div>
            )}
          </div>
        </div>

        {user.cover ? (
          <div className="flex justify-between">
            <Form method="post" encType="multipart/form-data">
              <div className="space-y-4">
                <p className="mb-2 font-medium">Choose a new image file</p>
                <div className="rounded-md border border-gray-200 p-0">
                  <label
                    htmlFor="cover-upload"
                    className="flex w-full cursor-pointer items-center overflow-hidden"
                  >
                    <div className="border-r border-gray-200 px-4 py-2">
                      <span className="text-sm font-medium">Choose file</span>
                    </div>
                    <div className="overflow-hidden px-4 py-2 text-sm text-ellipsis whitespace-nowrap text-gray-500">
                      {fileName || "No file chosen"}
                    </div>
                    <Input
                      type="file"
                      id="cover-upload"
                      name="cover"
                      accept=".jpg, .jpeg, .png, .webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>

                {actionData?.errors?.message && (
                  <div className="text-sm text-red-500">
                    {actionData.errors.message}
                  </div>
                )}

                <div className="flex justify-between gap-4">
                  <Button type="submit">Update Cover Image</Button>

                  <div className="flex gap-3">
                    <Form method="post" encType="multipart/form-data">
                      <input type="hidden" name="action" value="remove" />
                      <Button type="submit" variant="destructive">
                        Remove Cover
                      </Button>
                    </Form>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate("/my-profile")}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </Form>
          </div>
        ) : (
          <Form method="post" encType="multipart/form-data">
            <div className="space-y-6">
              <div className="mb-4">
                <p className="mb-2 font-medium">Choose an image file</p>
                <div className="rounded-md border border-gray-200 p-0">
                  <label
                    htmlFor="cover-upload"
                    className="flex w-full cursor-pointer items-center overflow-hidden"
                  >
                    <div className="border-r border-gray-200 px-4 py-2">
                      <span className="text-sm font-medium">Choose file</span>
                    </div>
                    <div className="overflow-hidden px-4 py-2 text-sm text-ellipsis whitespace-nowrap text-gray-500">
                      {fileName || "No file chosen"}
                    </div>
                    <Input
                      type="file"
                      id="cover-upload"
                      name="cover"
                      accept=".jpg, .jpeg, .png, .webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              </div>

              {actionData?.errors?.message && (
                <div className="text-sm text-red-500">
                  {actionData.errors.message}
                </div>
              )}

              <div className="flex justify-between">
                <Button type="submit">Upload Cover Image</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/my-profile")}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireCandidate(request);
  if (!user) return new Response("Unauthorized", { status: 401 });

  try {
    // Check for removal action first
    const clone = request.clone();
    const formData = await clone.formData();
    const action = formData.get("action");

    // Handle cover removal
    if (action === "remove" && user.cover) {
      try {
        const publicId = extractPublicIdFromUrl(user.cover);
        if (publicId) {
          await deleteFile(publicId, "covers");
        }

        // Update database to remove the cover reference
        await User.findByIdAndUpdate(user._id, { cover: null });
        return redirect("/my-profile");
      } catch (err) {
        console.error("Error removing cover image:", err);
        return { errors: { message: "Failed to remove the cover image." } };
      }
    }

    // Define the upload handler for Cloudinary
    const uploadHandler = async (fileUpload: FileUpload) => {
      if (fileUpload.fieldName === "cover") {
        const uploadResult = await uploadImage(fileUpload, "covers");
        return uploadResult.secure_url;
      }
    };

    // Parse form data with upload handler for Cloudinary
    const parsedFormData = await parseFormData(request, uploadHandler);

    // Get the URL from file upload
    let fileUploadUrl = parsedFormData.get("cover") as string | null;

    // If no file was uploaded, return an error
    if (!fileUploadUrl) {
      return {
        errors: {
          message: "Please select an image file to upload.",
        },
      };
    }

    // Delete the old cover if it exists
    if (user.cover) {
      const publicId = extractPublicIdFromUrl(user.cover);
      if (publicId) {
        try {
          await deleteFile(publicId, "covers");
        } catch (error) {
          console.error("Error deleting old cover:", error);
          // Continue even if deletion fails
        }
      }
    }

    // Update the user with the new cover URL
    await User.findByIdAndUpdate(user._id, { cover: fileUploadUrl });
    return redirect("/my-profile");
  } catch (error) {
    console.error("Error updating cover image:", error);
    return {
      errors: { message: error.message || "Failed to update cover image." },
    };
  }
}

// Helper function moved to top level for reuse
function extractPublicIdFromUrl(url: string) {
  const match = url.match(
    /\/(?:v\d+\/)?([^\/]+\/[^\/\.]+)(?:\.[a-zA-Z0-9]+)?$/,
  );
  return match ? match[1] : null;
}
