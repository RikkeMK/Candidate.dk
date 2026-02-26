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
import { requireCandidate } from "~/services/auth.server";

export default function AddProject() {
  const navigate = useNavigate();

  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogTitle>Create a project</DialogTitle>
        <Form className="flex w-full flex-col gap-6" method="post">
          <div className="flex flex-col gap-2">
            <Label className="text-md">Title</Label>
            <Input
              type="text"
              id="title"
              name="title"
              required
              placeholder="Title"
              maxLength={50}
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Image</Label>
            <p className="text-muted-foreground text-sm">
              Paste an image URL to use as a cover image for the project.
            </p>
            <Input
              type="text"
              id="image"
              required
              name="image"
              placeholder="Image URL"
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Description</Label>
            <Input
              type="text"
              id="description"
              name="description"
              required
              placeholder="Description"
              maxLength={200}
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Link</Label>
            <Input
              type="text"
              id="link"
              name="link"
              required
              placeholder="Link"
              maxLength={200}
              className="w-full"
            />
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
