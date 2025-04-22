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

        <Form method="post" className="flex flex-col gap-4">
          <Input
            type="file"
            id="cv"
            name="cv"
            accept=".pdf, .doc, .docx"
            required
          />

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" type="button">
                Close
              </Button>
            </DialogClose>
            <Button type="submit">Save</Button>´{" "}
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const file = formData.get("cv") as File | null;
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

  console.log(file);

  // Simulate file upload (replace this with actual file storage logic)
  const filePath = `/uploads/${file}`;

  // Add the attachment to the candidate's attachments array
  candidate.attachments = candidate.attachments || [];
  candidate.attachments.push({
    title: "CV", // You can customize this based on the form or file metadata
    file: filePath,
  });

  // Save the updated candidate document
  await candidate.save();

  return redirect("/my-profile");
}
