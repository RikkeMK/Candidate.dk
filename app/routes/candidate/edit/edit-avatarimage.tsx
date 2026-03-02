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
import { useState } from "react";
import { requireCandidate } from "~/services/auth.server";
import { UserIcon } from "lucide-react";
import User from "~/db/models/User";
import type { Route } from "./+types/edit-avatarimage";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import { uploadImage } from "~/services/fileHandler/cloudinary-upload.server";
import { deleteFile } from "~/services/fileHandler/cloudinary-delete.server";
import EditImage from "~/components/EditImage";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCandidate(request);
  if (!user) return redirect("/signin");
  return { user };
}

export default function EditAvatarImage({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData;

  return (
    <EditImage
      currentImage={user.avatar}
      redirectPath="/my-profile"
      imageType="avatar"
    />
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

    // Handle avatar removal
    if (action === "remove" && user.avatar) {
      try {
        const publicId = extractPublicIdFromUrl(user.avatar);
        if (publicId) {
          await deleteFile(publicId, "avatars");
        }

        // Update database to remove the avatar reference
        await User.findByIdAndUpdate(user._id, { avatar: null });
        return redirect("/my-profile");
      } catch (err) {
        console.error("Error removing avatar image:", err);
        return { errors: { message: "Failed to remove the profile picture." } };
      }
    }

    // Define the upload handler for Cloudinary
    const uploadHandler = async (fileUpload: FileUpload) => {
      if (fileUpload.fieldName === "avatar") {
        const uploadResult = await uploadImage(fileUpload, "avatars");
        return uploadResult?.secure_url ?? undefined;
      }
    };

    // Parse form data with upload handler for Cloudinary
    const parsedFormData = await parseFormData(request, uploadHandler);

    // Get the URL from file upload
    let fileUploadUrl = parsedFormData.get("avatar") as string | null;

    // If no file was uploaded, return an error
    if (!fileUploadUrl) {
      return {
        errors: {
          message: "Please select an image file to upload.",
        },
      };
    }

    // Delete the old avatar if it exists
    if (user.avatar) {
      const publicId = extractPublicIdFromUrl(user.avatar);
      if (publicId) {
        try {
          await deleteFile(publicId, "avatars");
        } catch (error) {
          console.error("Error deleting old avatar:", error);
          // Continue even if deletion fails
        }
      }
    }

    // Update the user with the new avatar URL
    await User.findByIdAndUpdate(user._id, { avatar: fileUploadUrl });
    return redirect("/my-profile");
  } catch (error: any) {
    console.error("Error updating avatar:", error);
    return { errors: { message: error.message || "Failed to update avatar." } };
  }
}

// Helper function moved to top level for reuse
function extractPublicIdFromUrl(url: string) {
  const match = url.match(
    /\/(?:v\d+\/)?([^\/]+\/[^\/\.]+)(?:\.[a-zA-Z0-9]+)?$/,
  );
  return match ? match[1] : null;
}
