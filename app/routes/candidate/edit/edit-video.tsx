// routes/candidate/edit/edit-video.tsx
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { useState, useRef } from "react";
import { requireCandidate } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import type { CandidateType } from "~/db/models/Candidate";
import type { Route } from "./+types/edit-video";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import { uploadVideo } from "~/services/fileHandler/cloudinary-upload.server";
import { deleteFile } from "~/services/fileHandler/cloudinary-delete.server";
import { DialogClose } from "@radix-ui/react-dialog";

const FILE_SIZE_LIMIT = {
  bytes: 2 * 1024 * 1024, // 2MB
  label: "2 MB",
};

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCandidate(request);
  if (!user) {
    return redirect("/signin");
  }

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  if (!candidate) {
    return redirect("/my-profile");
  }

  return { candidate };
}

export default function EditVideoModal({ loaderData }: Route.ComponentProps) {
  const { candidate } = loaderData;
  const navigate = useNavigate();
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSizeError, setFileSizeError] = useState<string | null>(null);
  const actionData = useActionData<{ errors?: { message?: string } }>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setFileName(file.name);
      if (file.size > FILE_SIZE_LIMIT.bytes) {
        setFileSizeError(
          `File size is too large. Maximum allowed is ${FILE_SIZE_LIMIT.label}`,
        );
      } else {
        setFileSizeError(null);
      }
    } else {
      setFileName(null);
      setFileSizeError(null);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Personal video</DialogTitle>
        </DialogHeader>

        {candidate.video ? (
          <>
            <div className="mb-4">
              <video
                className="aspect-video w-full rounded-lg border border-gray-200"
                src={candidate.video}
                width="100%"
                controls
                controlsList="nodownload"
              ></video>
            </div>

            <DialogFooter className="flex justify-end gap-4">
              <Form method="post" encType="multipart/form-data">
                <input type="hidden" name="action" value="remove" />
                <Button type="submit" variant="destructive">
                  Remove video
                </Button>
              </Form>
              <Button
                type="button"
                onClick={() =>
                  navigate("/my-profile", { preventScrollReset: true })
                }
              >
                Close
              </Button>
            </DialogFooter>
          </>
        ) : (
          <Form method="post" encType="multipart/form-data">
            <div className="space-y-6">
              <div className="text-md">
                <p className="mb-3">
                  You have not uploaded a video yet, select and upload below.
                </p>
                <p className="mb-4">
                  A video resume can make your application more memorable,
                  allows you to convey your personality and help you stand out
                  from the pool of applicants.
                </p>
              </div>

              <div>
                <h3 className="mb-4 text-xl font-bold">
                  Tips for a great video resume:
                </h3>
                <ul className="my-4 list-inside list-disc space-y-1 text-sm text-gray-500">
                  <li>Keep it short and sweet, aim for 1-2 minutes.</li>
                  <li>
                    Introduce yourself and explain why you are the best
                    candidate for the job.
                  </li>
                  <li>Highlight your skills and experience.</li>
                  <li>
                    Make sure you are in a well-lit area and the background is
                    not distracting.
                  </li>
                  <li>Dress professionally.</li>
                  <li>Speak clearly and confidently.</li>
                  <li>Smile and be yourself!</li>
                </ul>
                <p className="text-md mb-6">Good luck!</p>
              </div>

              <div className="rounded-lg border border-gray-200 p-0">
                <label
                  htmlFor="video-upload"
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
                    id="video-upload"
                    name="video"
                    accept=".mp4, .mov, .avi, .wmv, .flv, .mkv, .webm"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />
                </label>
              </div>

              {fileSizeError && (
                <p className="text-sm text-red-600">{fileSizeError}</p>
              )}
              {actionData?.errors?.message && (
                <p className="text-sm text-red-600">
                  {actionData.errors.message}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <DialogClose asChild>
                  <Button variant="outline" type="button">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={!!fileSizeError || !fileName}>
                  Upload video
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

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    // Get the candidate associated with the user
    const candidate = await Candidate.findOne({ userId: user._id });

    if (!candidate) {
      return new Response("Candidate not found", { status: 404 });
    }

    // Get form data to check for removal action first
    const clone = request.clone();
    const formData = await clone.formData();
    const action = formData.get("action");

    // Handle video removal
    if (action === "remove" && candidate.video) {
      try {
        // Extract the public ID from the video URL
        const publicId = extractPublicIdFromUrl(candidate.video);
        if (publicId) {
          await deleteFile(publicId, "videos", "video");
        }

        // Update database to remove the video reference
        await Candidate.findByIdAndUpdate(
          candidate._id,
          {
            $set: {
              video: null,
            },
          },
          { runValidators: true },
        );

        return redirect("/my-profile");
      } catch (err) {
        console.error("Error removing video:", err);
        return { errors: { message: "Failed to remove the video." } };
      }
    }

    // Define the upload handler for Cloudinary
    const uploadHandler = async (fileUpload: FileUpload) => {
      if (fileUpload.fieldName === "video") {
        const uploadResult = await uploadVideo(fileUpload, "videos");
        return uploadResult?.secure_url || undefined;
      }
    };

    // Parse form data with upload handler for Cloudinary
    const parsedFormData = await parseFormData(request, uploadHandler);

    // Get the URL from file upload
    const videoUrl = parsedFormData.get("video") as string | null;

    // If no file was uploaded, return an error
    if (!videoUrl) {
      return {
        errors: {
          message: "Please select a video file to upload.",
        },
      };
    }

    // Delete the old video if it exists
    if (candidate.video) {
      const publicId = extractPublicIdFromUrl(candidate.video);
      if (publicId) {
        try {
          await deleteFile(publicId, "videos", "video");
        } catch (error) {
          console.error("Error deleting old video:", error);
          // Continue even if deletion fails
        }
      }
    }

    // Update the candidate with the new video URL
    await Candidate.findByIdAndUpdate(
      candidate._id,
      {
        $set: {
          video: videoUrl,
        },
      },
      { runValidators: true },
    );

    return redirect("/my-profile");
  } catch (error: any) {
    console.error("Error updating candidate video:", error);
    return { errors: { message: error.message || "Failed to update video." } };
  }
}

function extractPublicIdFromUrl(url: string) {
  const match = url.match(
    /\/(?:v\d+\/)?([^\/]+\/[^\/\.]+)(?:\.[a-zA-Z0-9]+)?$/,
  );
  return match ? match[1] : null;
}
