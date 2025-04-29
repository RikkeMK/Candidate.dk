// routes/candidate/edit/edit-coverimage.tsx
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
import fs from "node:fs";
import path from "node:path";
import { v4 as uuidv4 } from "uuid";
import User from "~/db/models/User";
import type { Route } from "./+types/edit-coverimage";

export async function loader({ request }: Route.LoaderArgs) {
  const candidate = await requireCandidate(request);

  return { candidate };
}

export default function EditCoverImage({ loaderData }: Route.ComponentProps) {
  const { candidate } = loaderData;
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

        <Form method="post" encType="multipart/form-data">
          <div className="space-y-6">
            <div className="mb-6">
              <div className="relative h-40 w-full overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
                {candidate.cover ? (
                  <img
                    src={candidate.cover}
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
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 font-medium">Or enter an image URL</p>
              <Input
                type="url"
                name="coverUrl"
                placeholder="Paste an image URL here"
                className="bg-transparent"
              />
            </div>

            {actionData?.errors?.message && (
              <div className="text-sm text-red-500">
                {actionData.errors.message}
              </div>
            )}

            <div className="flex justify-between">
              <Button type="submit">Update Cover Image</Button>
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
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireCandidate(request);
  if (!user) return new Response("Unauthorized", { status: 401 });

  try {
    const formData = await request.formData();
    const coverFile = formData.get("cover") as File;
    const coverUrl = formData.get("coverUrl") as string;

    if ((!coverFile || coverFile.size === 0) && !coverUrl) {
      return redirect("/my-profile");
    }

    let uploadedCoverUrl = null;

    if (coverFile && coverFile.size > 0) {
      if (coverFile.size > 10485760) {
        // 10MB limit for cover images
        return {
          errors: { message: "Image file is too large. Maximum size is 10MB." },
        };
      }

      if (!coverFile.type.startsWith("image/")) {
        return { errors: { message: "File must be an image." } };
      }

      uploadedCoverUrl = await uploadCoverImage(coverFile);
    } else if (coverUrl) {
      uploadedCoverUrl = coverUrl;
    }

    if (uploadedCoverUrl) {
      await User.findByIdAndUpdate(user._id, { cover: uploadedCoverUrl });
    }

    return redirect("/my-profile");
  } catch (error) {
    console.error("Error updating cover image:", error);
    return { errors: { message: "Failed to update cover image." } };
  }
}

async function uploadCoverImage(file: File) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileExtension = file.name.split(".").pop() || "jpg";
    const fileName = `${uuidv4()}.${fileExtension}`;

    const publicPath = path.join(process.cwd(), "public");
    const uploadDir = path.join(publicPath, "uploads", "covers");
    const filePath = path.join(uploadDir, fileName);

    if (!fs.existsSync(uploadDir)) {
      await fs.promises.mkdir(uploadDir, { recursive: true });
    }

    await fs.promises.writeFile(filePath, buffer);
    return `/uploads/covers/${fileName}`;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw new Error("Failed to upload cover image");
  }
}
