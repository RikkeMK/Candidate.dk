import { useState } from "react";
import { Form, redirect, useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { getUserFromSession } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import { uploadAttachment } from "~/services/fileHandler/cloudinary-upload.server";
import { deleteFile } from "~/services/fileHandler/cloudinary-delete.server";
import type { Route } from "../+types/candidate";

export async function loader({ request }: Route.LoaderArgs) {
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

export default function EditAttachments({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const { candidate } = loaderData;

  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile");
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Attachments</DialogTitle>
        </DialogHeader>

        {/* Display existing attachments */}
        <div className="flex flex-col gap-4">
          {candidate.attachments.length > 0 ? (
            candidate.attachments.map((attachment, index) => (
              <div key={index} className="flex items-center gap-4">
                {editingIndex === index ? (
                  <Form
                    method="post"
                    className="flex w-full items-center gap-2"
                  >
                    <Input
                      type="text"
                      name="newTitle"
                      defaultValue={attachment.title}
                      placeholder="Edit title"
                      className="flex-grow"
                    />
                    <input type="hidden" name="file" value={attachment.file} />
                    <Button
                      type="submit"
                      name="action"
                      value="edit"
                      variant="secondary"
                    >
                      Save
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setEditingIndex(null)}
                    >
                      Cancel
                    </Button>
                  </Form>
                ) : (
                  <div className="flex w-full items-center justify-between">
                    <a
                      href={attachment.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 underline"
                    >
                      {attachment.title}
                    </a>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setEditingIndex(index)}
                      >
                        Edit
                      </Button>
                      <Form method="post">
                        <input
                          type="hidden"
                          name="file"
                          value={attachment.file}
                        />
                        <Button
                          type="submit"
                          name="action"
                          value="delete"
                          variant="destructive"
                        >
                          Delete
                        </Button>
                      </Form>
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
        <Form
          method="post"
          encType="multipart/form-data"
          className="mt-6 flex flex-col gap-4"
        >
          <Input
            type="file"
            id="attachment"
            name="attachment"
            accept=".pdf"
            required
          />
          <Input
            type="text"
            id="title"
            name="title"
            placeholder="Enter a title for the file"
            required
          />

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" type="button">
                Close
              </Button>
            </DialogClose>
            <Button type="submit">Upload</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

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

    // Extract the Cloudinary public ID from the file URL
    const publicId = file.split("/").pop()?.split(".")[0];
    if (!publicId) {
      throw new Response("Invalid file URL", { status: 400 });
    }

    // Delete the file from Cloudinary
    await deleteFile(publicId, "attachments");

    // Remove the attachment from the database
    const filteredAttachments = candidate.attachments.filter(
      (att) => att.file !== file,
    );
    candidate.attachments.splice(
      0,
      candidate.attachments.length,
      ...filteredAttachments,
    );
  } else {
    const file = parsedFormData.get("attachment") as File;
    const title = parsedFormData.get("title") as string;

    if (!file || !title) {
      throw new Response("Invalid data", { status: 400 });
    }

    candidate.attachments.push({ title, file });
  }

  await candidate.save();
  return redirect("/my-profile");
}
