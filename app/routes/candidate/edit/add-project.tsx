import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Form, data, useActionData, useNavigate } from "react-router";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { useEffect, useRef, useState } from "react";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import Candidate from "~/db/models/Candidate";
import { requireCandidate } from "~/services/auth.server";
import { uploadImage } from "~/services/fileHandler/cloudinary-upload.server";

interface ActionData {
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
}

function toErrorText(error: unknown): string {
  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }

  return "Something went wrong.";
}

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

export default function AddProject() {
  const navigate = useNavigate();
  const actionData = useActionData<ActionData>();
  const [fileName, setFileName] = useState<string | null>(null);
  const [imageUrlValue, setImageUrlValue] = useState(
    actionData?.values?.image ?? "",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [descriptionCount, setDescriptionCount] = useState(0);
  const titleError = toErrorText(actionData?.errors?.title);
  const imageError = toErrorText(actionData?.errors?.image);
  const descriptionError = toErrorText(actionData?.errors?.description);
  const linkError = toErrorText(actionData?.errors?.link);

  useEffect(() => {
    if (actionData && !actionData.errors) {
      navigate("/my-profile", { preventScrollReset: true });
    }
  }, [actionData, navigate]);

  useEffect(() => {
    setImageUrlValue(actionData?.values?.image ?? "");
  }, [actionData?.values?.image]);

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
      onOpenChange={() => {
        navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogTitle>Create a project</DialogTitle>
        <Form
          className="flex w-full flex-col gap-6"
          method="post"
          encType="multipart/form-data"
        >
          <div className="flex flex-col gap-2">
            <Label className="text-md">Title</Label>
            <Input
              type="text"
              id="title"
              name="title"
              placeholder="Title"
              maxLength={28}
              className="w-full"
              defaultValue={actionData?.values?.title ?? ""}
              aria-invalid={actionData?.errors?.title ? "true" : "false"}
            />
            {actionData?.errors?.title ? (
              <p className="m-2 text-xs text-red-600">{titleError}</p>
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
                  aria-live="polite"
                  className="hidden"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                />
              </label>
            </div>
            {actionData?.errors?.image ? (
              <p className="m-2 text-xs text-red-600">{imageError}</p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Description</Label>
            <Input
              type="text"
              id="description"
              name="description"
              placeholder="Description"
              maxLength={110}
              className="w-full"
              defaultValue={actionData?.values?.description ?? ""}
              aria-invalid={actionData?.errors?.description ? "true" : "false"}
              onChange={(e) => setDescriptionCount(e.target.value.length)}
            />
            <div className="flex justify-between text-xs">
              <div>
                {actionData?.errors?.description ? (
                  <p className="text-red-600">{descriptionError}</p>
                ) : null}
              </div>
              <span
                className={
                  descriptionCount === 110 ? "text-red-600" : "text-gray-500"
                }
              >
                {descriptionCount}/110
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Link</Label>
            <Input
              type="text"
              id="link"
              name="link"
              placeholder="Link"
              maxLength={200}
              className="w-full"
              defaultValue={actionData?.values?.link ?? ""}
              aria-invalid={actionData?.errors?.link ? "true" : "false"}
            />
            {actionData?.errors?.link ? (
              <p className="m-2 text-xs text-red-600">{linkError}</p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2">
            <DialogTrigger asChild>
              <Button type="reset" variant="outline">
                Cancel
              </Button>
            </DialogTrigger>
            {/* Remove DialogTrigger from submit button */}
            <Button type="submit">Create project</Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: { request: Request }) {
  // Get the current user from the session
  const currentUser = await requireCandidate(request);

  // Find the candidate using the current user's ID
  const candidate = await Candidate.findOne({ userId: currentUser._id });
  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  const clone = request.clone();
  const rawFormData = await clone.formData();
  const rawTitle = String(rawFormData.get("title") ?? "").trim();
  const rawDescription = String(rawFormData.get("description") ?? "").trim();
  const rawImage = String(rawFormData.get("image") ?? "").trim();
  const rawLink = String(rawFormData.get("link") ?? "").trim();
  const rawImageFile = rawFormData.get("imageFile");
  const hasImageFile = rawImageFile instanceof File && rawImageFile.size > 0;

  const preValidationErrors: NonNullable<ActionData["errors"]> = {};

  if (!rawTitle) {
    preValidationErrors.title = "Title is required.";
  }

  if (!rawDescription) {
    preValidationErrors.description = "Description is required.";
  }

  if (!rawLink) {
    preValidationErrors.link = "Link is required.";
  } else {
    try {
      const parsedUrl = new URL(rawLink);
      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        preValidationErrors.link = "Link must start with http:// or https://.";
      }
    } catch (error) {
      preValidationErrors.link = "Link must be a valid URL.";
    }
  }

  if (!rawImage && !hasImageFile) {
    preValidationErrors.image = "Image URL or image file is required.";
  }

  if (Object.keys(preValidationErrors).length > 0) {
    return data(
      {
        errors: preValidationErrors,
        values: {
          title: rawTitle,
          image: rawImage,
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
    const description = String(formData.get("description") ?? "").trim();
    const imageUrlInput = String(formData.get("image") ?? "").trim();
    const uploadedImageUrl = (formData.get("imageFile") as string | null) ?? "";
    const link = String(formData.get("link") ?? "").trim();
    const image = uploadedImageUrl || imageUrlInput;

    if (!image) {
      return data(
        {
          errors: {
            image: "Image URL or image file is required.",
          },
          values: {
            title,
            image: imageUrlInput,
            description,
            link,
          },
        },
        { status: 400 },
      );
    }

    const baseSlug = createBaseSlug(title);
    let uniqueSlug = baseSlug;
    const existingSlugs = Array.isArray(candidate.projects)
      ? candidate.projects.map(
          (project: { slug?: string | null }) => project.slug,
        )
      : [];

    if (existingSlugs.includes(uniqueSlug)) {
      let counter = 2;
      while (existingSlugs.includes(uniqueSlug)) {
        uniqueSlug = `${baseSlug}-${counter}`;
        counter += 1;
      }
    }

    // Create the new project object
    const newProject = {
      title,
      slug: uniqueSlug,
      image,
      description,
      link,
    };

    // Push the new project into the candidate's projects array
    candidate.projects.push(newProject);

    // Save the updated candidate document
    await candidate.save();

    // Return success response without redirecting
    return data({ ok: true }, { status: 200 });
  } catch (error) {
    return data(
      {
        errors: {
          image: toErrorText(error),
        },
        values: {
          title: rawTitle,
          image: rawImage,
          description: rawDescription,
          link: rawLink,
        },
      },
      { status: 400 },
    );
  }
}
