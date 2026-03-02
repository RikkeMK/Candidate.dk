import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Form, data, redirect, useActionData, useNavigate } from "react-router";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { useEffect, useRef, useState } from "react";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import Candidate from "~/db/models/Candidate";
import type { Route } from "./+types/edit-project";
import { requireCandidate } from "~/services/auth.server";
import { uploadImage } from "~/services/fileHandler/cloudinary-upload.server";

function createBaseSlug(value: string): string {
  const normalized = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || "project";
}

export async function loader({ request, params }: Route.LoaderArgs) {
  // Get the current user from the session
  const currentUser = await requireCandidate(request);

  // Fetch the candidate from the database
  const candidate = await Candidate.findOne({ userId: currentUser._id }).lean();
  if (!candidate) {
    return redirect("/onboarding/candidate-info");
  }

  // Get the slug from the route parameters
  const { slug } = params;
  if (!slug) {
    throw new Response("Project slug not provided", { status: 400 });
  }

  // Extract the specific project using the slug
  const project = candidate.projects.find((p: any) => p.slug === slug);
  if (!project) {
    throw new Response("Project not found", { status: 404 });
  }

  // Return the project data
  return project;
}

export default function EditProject({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const project = loaderData;
  const actionData = useActionData<{
    errors?: {
      title?: string;
      image?: string;
      description?: string;
      link?: string;
    };
    values?: {
      title: string;
      image: string;
      description: string;
      link: string;
    };
  }>();
  const [descriptionCount, setDescriptionCount] = useState(
    (project.description || "").length,
  );
  const [fileName, setFileName] = useState<string | null>(null);
  const [imageUrlValue, setImageUrlValue] = useState(
    actionData?.values?.image ?? project.image ?? "",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (actionData && !actionData.errors) {
      navigate("/my-profile", { preventScrollReset: true });
    }
  }, [actionData, navigate]);

  useEffect(() => {
    setImageUrlValue(actionData?.values?.image ?? project.image ?? "");
  }, [actionData?.values?.image, project.image]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
      setImageUrlValue("");
    } else {
      setFileName(null);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogTitle>Edit project</DialogTitle>
        <Form
          className="flex w-full flex-col gap-6"
          method="post"
          encType="multipart/form-data"
        >
          <input type="hidden" name="oldSlug" value={project.slug ?? ""} />
          <div className="flex flex-col gap-2">
            <Label className="text-md">Title</Label>
            <Input
              type="text"
              id="title"
              name="title"
              placeholder="Title"
              defaultValue={actionData?.values?.title ?? project.title ?? ""}
              maxLength={28}
              className="w-full"
              aria-invalid={actionData?.errors?.title ? "true" : "false"}
            />
            {actionData?.errors?.title ? (
              <p className="m-2 text-xs text-red-600">
                {actionData.errors.title}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Image</Label>
            <p className="text-muted-foreground text-sm">
              Paste an image URL to use as a cover image for the project.
            </p>
            <Input
              type="text"
              id="image"
              name="image"
              placeholder="Image URL"
              className="w-full"
              value={imageUrlValue}
              onChange={(e) => {
                const nextValue = e.target.value;
                setImageUrlValue(nextValue);

                if (nextValue.trim() && fileInputRef.current) {
                  fileInputRef.current.value = "";
                  setFileName(null);
                }
              }}
              aria-invalid={actionData?.errors?.image ? "true" : "false"}
            />
            <p className="text-muted-foreground text-sm">
              Or upload an image file.
            </p>
            <div className="rounded-md border border-gray-200 p-0">
              <label
                htmlFor="project-image-upload"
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
                  id="project-image-upload"
                  name="imageFile"
                  accept=".jpg, .jpeg, .png, .webp"
                  className="hidden"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                />
              </label>
            </div>
            {actionData?.errors?.image ? (
              <p className="m-2 text-xs text-red-600">
                {actionData.errors.image}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Description</Label>
            <Input
              type="text"
              id="description"
              name="description"
              placeholder="Description"
              defaultValue={
                actionData?.values?.description ?? project.description ?? ""
              }
              maxLength={110}
              className="w-full"
              onChange={(e) => setDescriptionCount(e.target.value.length)}
              aria-invalid={actionData?.errors?.description ? "true" : "false"}
            />
            {actionData?.errors?.description ? (
              <p className="m-2 text-xs text-red-600">
                {actionData.errors.description}
              </p>
            ) : null}
            <div
              className={`text-right text-xs ${
                descriptionCount === 110 ? "text-red-600" : "text-gray-500"
              }`}
            >
              {descriptionCount}/110
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Link</Label>
            <Input
              type="text"
              id="link"
              name="link"
              placeholder="Link"
              defaultValue={actionData?.values?.link ?? project.link ?? ""}
              maxLength={200}
              className="w-full"
              aria-invalid={actionData?.errors?.link ? "true" : "false"}
            />
            {actionData?.errors?.link ? (
              <p className="m-2 text-xs text-red-600">
                {actionData.errors.link}
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2">
            <DialogTrigger asChild>
              <Button type="reset" variant="outline">
                Cancel
              </Button>
            </DialogTrigger>
            <Button type="submit">Save changes</Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request, params }: Route.ActionArgs) {
  const currentUser = await requireCandidate(request);

  const clone = request.clone();
  const rawFormData = await clone.formData();
  const actionParam = rawFormData.get("action");

  // Handle delete action
  if (actionParam === "delete") {
    const slug = params.slug;

    if (!slug) {
      throw new Response("Project slug not provided", { status: 400 });
    }

    const updatedCandidate = await Candidate.findOneAndUpdate(
      { userId: currentUser._id },
      { $pull: { projects: { slug } } },
      { new: true },
    );

    if (!updatedCandidate) {
      throw new Response("Candidate not found", { status: 404 });
    }

    return redirect("/my-profile");
  }

  const oldSlug = String(rawFormData.get("oldSlug") ?? "");
  const rawTitle = String(rawFormData.get("title") ?? "");
  const rawImageUrl = String(rawFormData.get("image") ?? "");
  const rawDescription = String(rawFormData.get("description") ?? "");
  const rawLink = String(rawFormData.get("link") ?? "");
  const title = rawTitle.trim();
  const imageUrl = rawImageUrl.trim();
  const description = rawDescription.trim();
  const link = rawLink.trim();
  const rawImageFile = rawFormData.get("imageFile");
  const hasImageFile = rawImageFile instanceof File && rawImageFile.size > 0;

  const preValidationErrors: {
    title?: string;
    image?: string;
    description?: string;
    link?: string;
  } = {};

  if (!title) {
    preValidationErrors.title = "Title is required.";
  }

  if (!description) {
    preValidationErrors.description = "Description is required.";
  }

  if (!link) {
    preValidationErrors.link = "Link is required.";
  } else {
    try {
      const parsedUrl = new URL(link);
      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        preValidationErrors.link = "Link must start with http:// or https://.";
      }
    } catch {
      preValidationErrors.link = "Link must be a valid URL.";
    }
  }

  // Check if image is provided (URL or file)
  if (!imageUrl && !hasImageFile) {
    preValidationErrors.image = "Image URL or image file is required.";
  }

  if (Object.keys(preValidationErrors).length > 0) {
    return data(
      {
        errors: preValidationErrors,
        values: {
          title: rawTitle,
          image: rawImageUrl,
          description: rawDescription,
          link: rawLink,
        },
      },
      { status: 400 },
    );
  }

  try {
    const uploadHandler = async (fileUpload: FileUpload) => {
      if (fileUpload.fieldName === "imageFile") {
        // Only upload if file has actual content
        if (!fileUpload.size || fileUpload.size === 0) {
          return null;
        }
        const uploadResult = await uploadImage(fileUpload, "projects");
        return (uploadResult as { secure_url: string }).secure_url;
      }
    };

    const formData = await parseFormData(request, uploadHandler);
    const title = String(formData.get("title") ?? "").trim();
    const imageUrlInput = String(formData.get("image") ?? "").trim();
    const uploadedImageUrl = (formData.get("imageFile") as string | null) ?? "";
    const description = String(formData.get("description") ?? "").trim();
    const link = String(formData.get("link") ?? "").trim();
    const image = uploadedImageUrl || imageUrlInput;

    const newSlug = createBaseSlug(title);

    let uniqueSlug = newSlug;
    if (newSlug && newSlug !== oldSlug) {
      const candidate = await Candidate.findOne({
        userId: currentUser._id,
      }).lean();
      if (!candidate) {
        throw new Response("Candidate not found", { status: 404 });
      }
      const existingSlugs = Array.isArray(candidate.projects)
        ? candidate.projects.map((p: any) => p.slug)
        : [];
      if (existingSlugs.includes(uniqueSlug)) {
        const baseSlug = uniqueSlug;
        let counter = 2;
        while (existingSlugs.includes(uniqueSlug)) {
          uniqueSlug = `${baseSlug}-${counter}`;
          counter += 1;
        }
      }
    }

    const updatedCandidate = await Candidate.findOneAndUpdate(
      { userId: currentUser._id, "projects.slug": oldSlug },
      {
        $set: {
          "projects.$.title": title,
          "projects.$.slug": uniqueSlug,
          "projects.$.image": image,
          "projects.$.description": description,
          "projects.$.link": link,
        },
      },
      { new: true },
    );

    if (!updatedCandidate) {
      throw new Response("Candidate or project not found", { status: 404 });
    }

    return data({ ok: true }, { status: 200 });
  } catch (error) {
    return data(
      {
        errors: {
          image: error instanceof Error ? error.message : "Upload failed.",
        },
        values: {
          title: rawTitle,
          image: rawImageUrl,
          description: rawDescription,
          link: rawLink,
        },
      },
      { status: 400 },
    );
  }
}
