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

export default function EditCover({ loaderData }: Route.ComponentProps) {
  const { user, recruiterId } = loaderData;

  return (
    <EditImage
      currentImage={user.cover}
      redirectPath={`/recruiter/${recruiterId}`}
      imageType="cover"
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

    if (action === "remove" && user.cover) {
      try {
        const publicId = extractPublicIdFromUrl(user.cover);
        if (publicId) {
          await deleteFile(publicId, "covers");
        }
        await User.findByIdAndUpdate(user._id, { cover: null });
        return redirect(`/recruiter/${recruiterId}`);
      } catch (error) {
        console.error("Error removing cover image:", error);
        return { errors: { message: "Failed to remove cover image" } };
      }
    }

    const uploadHandler = async (fileUpload: FileUpload) => {
      if (fileUpload.fieldName === "cover") {
        const uploadResult = await uploadImage(fileUpload, "covers");
        return uploadResult?.secure_url || undefined;
      }
    };

    const parsedFormData = await parseFormData(request, uploadHandler);
    const fileUploadUrl = parsedFormData.get("cover") as string | null;

    if (!fileUploadUrl) {
      return {
        errors: { message: "Please select an image file to upload." },
      };
    }

    if (user.cover) {
      const publicId = extractPublicIdFromUrl(user.cover);
      if (publicId) {
        try {
          await deleteFile(publicId, "covers");
        } catch (error) {
          console.error("Error deleting old cover:", error);
        }
      }
    }

    await User.findByIdAndUpdate(user._id, { cover: fileUploadUrl });
    return redirect(`/recruiter/${recruiterId}`);
  } catch (error: any) {
    console.error("Error updating cover image:", error);
    return {
      errors: { message: error.message || "Failed to update cover image." },
    };
  }
}

function extractPublicIdFromUrl(url: string) {
  const match = url.match(
    /\/(?:v\d+\/)?([^\/]+\/[^\/\.]+)(?:\.[a-zA-Z0-9]+)?$/,
  );
  return match ? match[1] : null;
}
