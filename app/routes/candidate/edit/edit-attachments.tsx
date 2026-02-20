import { useEffect, useState } from "react";
import { redirect, useNavigate, useFetcher } from "react-router";
import { Button } from "~/components/ui/button";
import { LoaderCircle, Pencil, Trash } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { requireCandidate } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import { uploadAttachment } from "~/services/fileHandler/cloudinary-upload.server";
import { deleteFile } from "~/services/fileHandler/cloudinary-delete.server";
import type { Route } from "./+types/edit-attachments";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCandidate(request);

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  if (!candidate) {
    return redirect("/my-profile");
  }
  return { candidate };
}

export default function EditAttachments({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const { candidate } = loaderData;

  const fetcher = useFetcher();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [hasReset, setHasReset] = useState(false); // Prevent infinite re-renders
  const [fileName, setFileName] = useState<string | null>(null);

  const isSubmitting = fetcher.state === "submitting";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) setFileName(e.target.files[0].name);
    else setFileName(null);
  };

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data && !hasReset) {
      setEditingIndex(null);
      setHasReset(true); // Ensure this block runs only once per fetcher completion
    }
  }, [fetcher.state, fetcher.data, hasReset]);

  useEffect(() => {
    if (fetcher.state === "submitting" && hasReset) {
      setHasReset(false);
    }
  }, [fetcher.state, hasReset]);

  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit attachments</DialogTitle>
        </DialogHeader>

        {/* Display existing attachments */}
        <div className="flex flex-col gap-2">
          {candidate.attachments.length > 0 ? (
            candidate.attachments.map((attachment, index) => (
              <div key={index}>
                {editingIndex === index ? (
                  <fetcher.Form
                    method="post"
                    className="flex items-center justify-between"
                  >
                    <Input
                      type="text"
                      name="newTitle"
                      defaultValue={attachment.title}
                      placeholder="Edit title"
                      className="h-10 min-w-65 flex-1"
                    />
                    <input type="hidden" name="file" value={attachment.file} />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setEditingIndex(null)}
                        disabled={isSubmitting}
                      >
                        Cancel
                      </Button>

                      <Button
                        type="submit"
                        name="action"
                        value="edit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          "Save"
                        )}
                      </Button>
                    </div>
                  </fetcher.Form>
                ) : (
                  <div className="flex items-center justify-between border-b border-gray-200 py-2">
                    <a
                      href={attachment.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-light text-blue-500 underline"
                    >
                      {attachment.title}
                    </a>
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setEditingIndex(index)}
                        disabled={isSubmitting}
                        className="cursor-pointer text-gray-600 hover:text-gray-800"
                      >
                        <Pencil className="h-5 w-5" />
                      </button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <button
                            type="button"
                            disabled={isSubmitting}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash className="h-5 w-5 cursor-pointer" />
                          </button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delete attachment</DialogTitle>
                          </DialogHeader>
                          <p>
                            Are you sure you want to delete "{attachment.title}
                            "?
                          </p>
                          <DialogFooter>
                            <DialogClose asChild>
                              <Button variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button
                              variant="destructive"
                              onClick={() => {
                                const formData = new FormData();
                                formData.set("action", "delete");
                                formData.set("file", attachment.file);
                                fetcher.submit(formData, { method: "post" });
                              }}
                              disabled={isSubmitting}
                            >
                              {isSubmitting ? (
                                <LoaderCircle className="h-4 w-4 animate-spin" />
                              ) : (
                                "Delete"
                              )}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-500">No attachments available.</p>
          )}
        </div>

        {/* Form to upload new attachments */}
        <fetcher.Form
          method="post"
          encType="multipart/form-data"
          className="mt-6 flex flex-col gap-4"
        >
          <div className="space-y-4">
            <p className="font-medium">Choose an attachment file</p>
            <div className="rounded-md border border-gray-200 p-0">
              <label
                htmlFor="attachment"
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
                  id="attachment"
                  name="attachment"
                  accept=".pdf"
                  className="hidden"
                  onChange={handleFileChange}
                  required
                />
              </label>
            </div>
          </div>

          <Input
            type="text"
            id="title"
            name="title"
            placeholder="Enter a title for the file"
            required
          />

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button" disabled={isSubmitting}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                "Upload"
              )}
            </Button>
          </DialogFooter>
        </fetcher.Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireCandidate(request);

  const candidate = await Candidate.findOne({ userId: user._id });
  if (!candidate) {
    return redirect("/my-profile");
  }

  const uploadHandler = async (fileUpload: FileUpload) => {
    if (fileUpload.fieldName === "attachment") {
      const uploadResult = (await uploadAttachment(
        fileUpload,
        "attachments",
      )) as { secure_url: string };
      return uploadResult.secure_url;
    }
  };

  const parsedFormData = await parseFormData(request, uploadHandler);
  const action = parsedFormData.get("action");

  if (action === "edit") {
    const file = parsedFormData.get("file") as string;
    const newTitle = parsedFormData.get("newTitle") as string;

    if (!file || !newTitle) {
      throw new Response("Invalid data", { status: 400 });
    }

    const attachment = candidate.attachments.find((att) => att.file === file);
    if (attachment) {
      attachment.title = newTitle;
    }
  } else if (action === "delete") {
    const file = parsedFormData.get("file") as string;

    if (!file) {
      throw new Response("Invalid data", { status: 400 });
    }

    const fileIdMatch = file.match(/\/([^\/]+)\.[^\/]+$/);
    const fileId = fileIdMatch ? fileIdMatch[1] : null;
    if (!fileId) {
      throw new Response("Invalid file URL format", { status: 400 });
    }

    await deleteFile(fileId, "attachments");

    // Remove attachment from array using Mongoose pull
    candidate.attachments.pull({ file });
  } else {
    const file = parsedFormData.get("attachment") as File;
    const title = parsedFormData.get("title") as string;

    if (!file || !title) {
      throw new Response("Invalid data", { status: 400 });
    }

    candidate.attachments.push({ title, file });
  }

  await candidate.save();

  // Return updated candidate data
  return { candidate };
}
