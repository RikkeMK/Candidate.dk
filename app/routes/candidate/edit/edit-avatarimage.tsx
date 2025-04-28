// routes/my-profile/edit-avatarimage.tsx
import { useNavigate, Form, redirect, useActionData } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { getUserFromSession } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import User from "~/db/models/User";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { useState, useRef } from "react";
import { writeFile, mkdir, unlink } from "node:fs/promises";
import { join, dirname } from "node:path";
import { v4 as uuidv4 } from "uuid";
import { existsSync } from "node:fs";
import { Trash, ImageIcon } from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

  return { user };
}

export default function EditAvatarImage() {
  const navigate = useNavigate();
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName(null);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate("/my-profile");
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Profile Picture
          </DialogTitle>
        </DialogHeader>

        <Form method="post" encType="multipart/form-data">
          <div className="space-y-6">
            <div className="mb-6 flex justify-center">
              <div className="flex h-48 w-48 items-center justify-center rounded-full border-2 border-dashed border-gray-300 bg-gray-50">
                <ImageIcon className="h-16 w-16 text-gray-400" />
              </div>
            </div>

            {/* File upload section */}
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

// Add a minimal action function for file handling
export async function action({ request }: ActionFunctionArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Process form data...
  // This is a simplified version - you'd want to add your image upload logic here

  return redirect("/my-profile");
}
