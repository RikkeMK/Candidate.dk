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
import type { CandidateType } from "~/db/models/Candidate";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { useState, useRef } from "react";
import { writeFile, mkdir, unlink } from "node:fs/promises";
import { join, dirname } from "node:path";
import { v4 as uuidv4 } from "uuid";
import { existsSync } from "node:fs";
import { Trash } from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  if (!candidate) {
    return redirect("/my-profile");
  }

  return { candidate };
}

interface LoaderData {
  candidate: CandidateType;
}

interface ComponentProps {
  loaderData: LoaderData;
}

export default function EditVideoModal({ loaderData }: ComponentProps) {
  const { candidate } = loaderData;
  const actionData = useActionData();
  const navigate = useNavigate();
  const [fileName, setFileName] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName(null);
    }
  };

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) navigate("/my-profile");
        }}
      >
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              Personal Video
            </DialogTitle>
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

              <div className="flex justify-end gap-4">
                <Dialog
                  open={deleteDialogOpen}
                  onOpenChange={setDeleteDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button type="button" variant="destructive">
                      Remove Video
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        Are you sure you want to delete this video?
                      </DialogTitle>
                      <DialogDescription className="mb-4">
                        This will permanently delete this video
                      </DialogDescription>
                      <Form method="post" className="flex flex-col gap-4">
                        <input type="hidden" name="action" value="remove" />
                        <div className="flex w-full flex-row gap-4">
                          <DialogTrigger className="w-full" asChild>
                            <Button
                              type="reset"
                              className="w-full"
                              variant="outline"
                            >
                              Cancel
                            </Button>
                          </DialogTrigger>
                          <Button
                            type="submit"
                            className="w-full"
                            variant="destructive"
                          >
                            Delete
                          </Button>
                        </div>
                      </Form>
                    </DialogHeader>
                  </DialogContent>
                </Dialog>

                <Button onClick={() => navigate("/my-profile")}>Close</Button>
              </div>
            </>
          ) : (
            <Form method="post" encType="multipart/form-data">
              <div className="space-y-6">
                <div className="text-lg">
                  <p className="mb-3">
                    You have not uploaded a video yet, select and upload below.
                  </p>
                  <p className="mb-3">
                    A video resume can make your application more memorable,
                    allows you to convey your personality and help you stand out
                    from the pool of applicants.
                  </p>
                </div>

                <div>
                  <h3 className="mb-3 text-xl font-bold">
                    Tips for a great video resume:
                  </h3>
                  <ul className="mb-6 list-disc space-y-2 pl-5 text-sm">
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
                  <p className="mb-3 font-medium">Good luck!</p>
                </div>

                {/* File upload and attachment name section */}

                <div className="mb-4">
                  <p className="mb-2 font-medium">Pick attachment file</p>
                  <div className="rounded-md border border-gray-200 p-0">
                    <label
                      htmlFor="video-upload"
                      className="flex w-full cursor-pointer items-center overflow-hidden"
                    >
                      <div className="border-r border-gray-200 px-4 py-2">
                        <span className="text-sm font-medium">Vælg fil</span>
                      </div>
                      <div className="overflow-hidden px-4 py-2 text-sm text-ellipsis whitespace-nowrap text-gray-500">
                        {fileName || "Der er ikke valgt nogen fil"}
                      </div>
                      <Input
                        type="file"
                        id="video-upload"
                        name="video"
                        accept="video/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="mb-2 font-medium">Insert url file</p>
                  <Input
                    type="url"
                    name="videoUrl"
                    placeholder="Or paste a video URL here"
                    className="bg-transparent"
                  />
                </div>

                <div className="flex justify-start">
                  <Button type="submit">Update Video</Button>
                </div>
              </div>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export async function action({ request }: ActionFunctionArgs) {
  const user = await getUserFromSession(request);

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    // Get the candidate associated with the user
    const candidate = await Candidate.findOne({ userId: user._id });

    if (!candidate) {
      return new Response("Candidate not found", { status: 404 });
    }

    // Process the form data
    const formData = await request.formData();
    const action = formData.get("action");

    // Handle video removal
    if (action === "remove" && candidate.video) {
      try {
        // Only try to delete the file if it's a local file (not an external URL)
        if (candidate.video.startsWith("/uploads/")) {
          const publicPath = join(process.cwd(), "public");
          const filePath = join(publicPath, candidate.video);

          // Check if file exists before attempting to delete
          if (existsSync(filePath)) {
            await unlink(filePath);
            console.log(`Video file deleted: ${filePath}`);
          }
        }

        // Update database to remove the video reference
        await Candidate.findByIdAndUpdate(
          candidate._id,
          {
            $set: {
              video: null,
              videoTitle: null,
            },
          },
          { runValidators: true },
        );

        return redirect("/my-profile");
      } catch (err) {
        console.error("Error removing video:", err);
        return new Response("Failed to remove the video.", { status: 500 });
      }
    }

    // Handle video upload
    const videoFile = formData.get("video") as File;
    const videoUrl = formData.get("videoUrl") as string;

    // If no file was uploaded and no URL provided, don't update
    if ((!videoFile || videoFile.size === 0) && !videoUrl) {
      return redirect("/my-profile");
    }

    let uploadedVideoUrl = null;

    // Handle file upload if provided
    if (videoFile && videoFile.size > 0) {
      // Validate the file
      if (videoFile.size > 52428800) {
        // 50MB limit
        return new Response("Video file is too large. Maximum size is 50MB.", {
          status: 400,
        });
      }

      // Check if file is a video
      if (!videoFile.type.startsWith("video/")) {
        return new Response("File must be a video.", { status: 400 });
      }

      try {
        // Delete previous video file if it exists and is a local file
        if (candidate.video && candidate.video.startsWith("/uploads/")) {
          const publicPath = join(process.cwd(), "public");
          const prevFilePath = join(publicPath, candidate.video);

          if (existsSync(prevFilePath)) {
            await unlink(prevFilePath);
            console.log(`Previous video file deleted: ${prevFilePath}`);
          }
        }

        // Create unique filename based on UUID to prevent collisions
        const fileExtension = videoFile.name.split(".").pop() || "mp4";
        const fileName = `${uuidv4()}.${fileExtension}`;

        // Define upload path
        const publicPath = join(process.cwd(), "public");
        const uploadDir = join(publicPath, "uploads", "videos");
        const filePath = join(uploadDir, fileName);

        // Create directory if it doesn't exist
        await mkdir(dirname(filePath), { recursive: true });

        // Get file buffer from the File object
        const buffer = Buffer.from(await videoFile.arrayBuffer());

        // Write the file to disk
        await writeFile(filePath, buffer);

        // Create a URL path that can be accessed from the browser
        uploadedVideoUrl = `/uploads/videos/${fileName}`;

        console.log(`Video uploaded successfully: ${uploadedVideoUrl}`);
      } catch (err) {
        console.error("File system error during upload:", err);
        return new Response("Failed to save the video file.", { status: 500 });
      }
    } else if (videoUrl) {
      // Before setting a new URL, delete the old file if it exists and is local
      if (candidate.video && candidate.video.startsWith("/uploads/")) {
        try {
          const publicPath = join(process.cwd(), "public");
          const prevFilePath = join(publicPath, candidate.video);

          if (existsSync(prevFilePath)) {
            await unlink(prevFilePath);
            console.log(`Previous video file deleted: ${prevFilePath}`);
          }
        } catch (err) {
          console.error("Error deleting previous video file:", err);
          // Continue with the update even if deletion fails
        }
      }

      // Use the provided URL directly
      uploadedVideoUrl = videoUrl;
    }

    // Update the candidate record with the new video URL and title
    await Candidate.findByIdAndUpdate(
      candidate._id,
      {
        $set: {
          video: uploadedVideoUrl,
        },
      },
      { runValidators: true },
    );

    return redirect("/my-profile");
  } catch (error) {
    console.error("Error updating candidate video:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
