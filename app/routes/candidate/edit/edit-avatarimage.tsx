// routes/candidate/edit/edit-avatarimage.tsx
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
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { useState } from "react";
import { requireCandidate } from "~/services/auth.server";
import { UserIcon } from "lucide-react";
import fs from "node:fs";
import path from "node:path";
import { v4 as uuidv4 } from "uuid";
import User from "~/db/models/User";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireCandidate(request);
  if (!user) return redirect("/signin");
  return { user };
}

export default function EditAvatarImage() {
  const { user } = useLoaderData<{ user: { avatar?: string } }>();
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
          <DialogTitle className="text-2xl font-bold">
            Profile Picture
          </DialogTitle>
        </DialogHeader>

        <Form method="post" encType="multipart/form-data">
          <div className="space-y-6">
            <div className="mb-6 flex justify-center">
              <div className="relative h-48 w-48 overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-50">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt="Current avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <UserIcon className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <p className="mb-2 font-medium">Choose an image file</p>
              <div className="rounded-md border border-gray-200 p-0">
                <label
                  htmlFor="avatar-upload"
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
                    id="avatar-upload"
                    name="avatar"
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
                name="avatarUrl"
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
              <Button type="submit">Update Profile Picture</Button>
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

export async function action({ request }: ActionFunctionArgs) {
  const user = await requireCandidate(request);
  if (!user) return new Response("Unauthorized", { status: 401 });

  try {
    const formData = await request.formData();
    const avatarFile = formData.get("avatar") as File;
    const avatarUrl = formData.get("avatarUrl") as string;

    if ((!avatarFile || avatarFile.size === 0) && !avatarUrl) {
      return redirect("/my-profile");
    }

    let uploadedAvatarUrl = null;

    if (avatarFile && avatarFile.size > 0) {
      if (avatarFile.size > 5242880) {
        return {
          errors: { message: "Image file is too large. Maximum size is 5MB." },
        };
      }

      if (!avatarFile.type.startsWith("image/")) {
        return { errors: { message: "File must be an image." } };
      }

      uploadedAvatarUrl = await uploadAvatarImage(avatarFile);
    } else if (avatarUrl) {
      uploadedAvatarUrl = avatarUrl;
    }

    if (uploadedAvatarUrl) {
      await User.findByIdAndUpdate(user._id, { avatar: uploadedAvatarUrl });
    }

    return redirect("/my-profile");
  } catch (error) {
    console.error("Error updating avatar:", error);
    return { errors: { message: "Failed to update avatar." } };
  }
}

async function uploadAvatarImage(file: File) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileExtension = file.name.split(".").pop() || "jpg";
    const fileName = `${uuidv4()}.${fileExtension}`;

    const publicPath = path.join(process.cwd(), "public");
    const uploadDir = path.join(publicPath, "uploads", "avatars");
    const filePath = path.join(uploadDir, fileName);

    if (!fs.existsSync(uploadDir)) {
      await fs.promises.mkdir(uploadDir, { recursive: true });
    }

    await fs.promises.writeFile(filePath, buffer);
    return `/uploads/avatars/${fileName}`;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw new Error("Failed to upload avatar");
  }
}
