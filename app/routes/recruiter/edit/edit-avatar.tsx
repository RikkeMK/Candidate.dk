import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Form, redirect, useNavigate } from "react-router";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { requireRecruiter } from "~/services/auth.server";
import User from "~/db/models/User"; // Assuming you have a User model
import type { Route } from "./+types/edit-cover";
import EditImage from "~/components/EditImage";
import { deleteFile } from "~/services/fileHandler/cloudinary-delete.server";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import { uploadImage } from "~/services/fileHandler/cloudinary-upload.server";

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireRecruiter(request);
  if (!user) return redirect("/signin");

  return { user, recruiterId: params.id ?? user._id.toString() };
}

export default function EditAvatar({ loaderData }: Route.ComponentProps) {
  const { user, recruiterId } = loaderData;

  return (
    <EditImage
      currentImage={user.avatar}
      redirectPath={`/recruiter/${recruiterId}`}
      imageType="avatar"
    />
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const user = await requireRecruiter(request);
  if (!user) return new Response("Unauthorized", { status: 401 });

  const recruiterId = params.id ?? user._id.toString();

  try {
    const clone = request.clone();
    const formData = await clone.formData();
    const action = formData.get("action");

    if (action === "remove" && user.avatar) {
      try {
        const publicId = extractPublicIdFromUrl(user.avatar);
        if (publicId) {
          await deleteFile(publicId, "avatars");
        }
        await User.findByIdAndUpdate(user._id, { avatar: null });
        return redirect(`/recruiter/${recruiterId}`);
      } catch (error) {
        console.error("Error removing avatar image:", error);
        return { errors: { message: "Failed to remove avatar image" } };
      }
    }

    const uploadHandler = async (fileUpload: FileUpload) => {
      if (fileUpload.fieldName === "avatar") {
        const uploadResult = await uploadImage(fileUpload, "avatars");
        return uploadResult?.secure_url ?? undefined;
      }
    };

    const parsedFormData = await parseFormData(request, uploadHandler);
    const fileUploadUrl = parsedFormData.get("avatar") as string | null;

    if (!fileUploadUrl) {
      return {
        errors: { message: "Please select an image file to upload." },
      };
    }

    if (user.avatar) {
      const publicId = extractPublicIdFromUrl(user.avatar);
      if (publicId) {
        try {
          await deleteFile(publicId, "avatars");
        } catch (error) {
          console.error("Error deleting old avatar:", error);
        }
      }
    }

    await User.findByIdAndUpdate(user._id, { avatar: fileUploadUrl });
    return redirect(`/recruiter/${recruiterId}`);
  } catch (error: any) {
    console.error("Error updating avatar image:", error);
    return {
      errors: { message: error.message || "Failed to update avatar image." },
    };
  }
}

function extractPublicIdFromUrl(url: string) {
  const match = url.match(
    /\/(?:v\d+\/)?([^\/]+\/[^\/\.]+)(?:\.[a-zA-Z0-9]+)?$/,
  );
  return match ? match[1] : null;
}
