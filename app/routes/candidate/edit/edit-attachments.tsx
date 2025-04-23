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
import type { Route } from "../+types/candidate";
import Candidate from "~/db/models/Candidate";
import { parseFormData, type FileUpload } from "@mjackson/form-data-parser";
import { uploadFile } from "~/services/fileHandler/cloudinary-upload";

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

export default function EditAttachments() {
  const navigate = useNavigate();
  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile");
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Introduction</DialogTitle>
        </DialogHeader>

        <Form
          method="post"
          encType="multipart/form-data"
          className="flex flex-col gap-4"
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
            <Button type="submit">Save</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const file = formData.get("attachment") as File | null;
  const title = formData.get("title") as string | null;
  const user = await getUserFromSession(request);

  if (!user) {
    return redirect("/signin");
  }

  const candidate = await Candidate.findOne({ userId: user._id });
  if (!candidate) {
    return redirect("/my-profile");
  }

  if (!file) {
    throw new Response("No file uploaded", { status: 400 });
  }

  if (!title) {
    throw new Response("No title provided", { status: 400 });
  }

  // Convert the file to a readable stream
  const stream = file.stream();

  try {
    // Upload the file to Cloudinary
    const uploadResult = await uploadFile(stream, "candidate_attachments");

    // Add the attachment to the candidate's attachments array
    candidate.attachments = candidate.attachments || [];
    candidate.attachments.push({
      title, // Use the user-provided title
      file: uploadResult.secure_url, // Use the secure URL from Cloudinary
    });

    // Save the updated candidate document
    await candidate.save();

    return redirect("/my-profile");
  } catch (error) {
    console.error("Error uploading file to Cloudinary:", error);
    throw new Response("File upload failed", { status: 500 });
  }
}
