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
import Candidate from "~/db/models/Candidate";
import { getUserFromSession } from "~/services/auth.server";

export default function AddProject() {
  const navigate = useNavigate();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate(-1);
      }}
    >
      <DialogContent>
        <DialogTitle>Create a project</DialogTitle>
        <Form className="flex w-full flex-col gap-2" method="post">
          <Label>Title</Label>
          <Input
            type="text"
            id="title"
            name="title"
            placeholder="Title"
            maxLength={50}
            className="w-full"
          />
          <Label>Image</Label>
          <p className="text-muted-foreground text-sm">
            Paste an image URL to use as a cover image for the project.
          </p>
          <Input
            type="text"
            id="image"
            name="image"
            placeholder="Image URL"
            className="w-full"
          />
          <Label>Description</Label>
          <Input
            type="text"
            id="description"
            name="description"
            placeholder="Description"
            maxLength={200}
            className="w-full"
          />
          <Label>Link</Label>
          <Input
            type="text"
            id="link"
            name="link"
            placeholder="Link"
            maxLength={200}
            className="w-full"
          />
          <div className="flex w-full flex-row gap-4">
            <DialogTrigger className="w-full" asChild>
              <Button type="reset" className="w-full" variant="outline">
                Cancel
              </Button>
            </DialogTrigger>
            {/* Remove DialogTrigger from submit button */}
            <Button type="submit" className="w-full">
              Create project
            </Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: { request: Request }) {
  // Get the current user from the session
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  // Find the candidate using the current user's ID
  const candidate = await Candidate.findOne({ userId: currentUser._id });
  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  // Get form data from the request
  const formData = await request.formData();
  const title = formData.get("title");
  const image = formData.get("image");
  const description = formData.get("description");
  const link = formData.get("link");
  console.log("Form data:", { title, image, description, link });

  // Create a simple slug from the title
  const slug =
    typeof title === "string" ? title.toLowerCase().replace(/\s+/g, "-") : "";

  // Create the new project object
  const newProject = {
    title,
    slug,
    image,
    description,
    link,
  };

  // Push the new project into the candidate's projects array
  candidate.projects.push(newProject);

  // Save the updated candidate document
  await candidate.save();

  // Redirect back to the profile edit page
  return redirect(`/candidates/${candidate._id}`);
}
