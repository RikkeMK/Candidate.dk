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
import type { Route } from "./+types/edit-project";
import { requireCandidate } from "~/services/auth.server";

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

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogTitle>Edit project</DialogTitle>
        <Form className="flex w-full flex-col gap-6" method="post">
          <input type="hidden" name="oldSlug" value={project.slug ?? ""} />
          <div className="flex flex-col gap-2">
            <Label className="text-md">Title</Label>
            <Input
              type="text"
              id="title"
              name="title"
              placeholder="Title"
              required
              defaultValue={project.title || ""}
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
              name="image"
              required
              placeholder="Image URL"
              defaultValue={project.image || ""}
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-md">Description</Label>
            <Input
              type="text"
              id="description"
              name="description"
              placeholder="Description"
              required
              defaultValue={project.description || ""}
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
              defaultValue={project.link || ""}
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
            <Button type="submit">Save changes</Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: { request: Request }) {
  const currentUser = await requireCandidate(request);

  const formData = await request.formData();

  const oldSlug = formData.get("oldSlug");
  const title = formData.get("title");
  const image = formData.get("image");
  const description = formData.get("description");
  const link = formData.get("link");

  // Create a new slug from the title
  const newSlug =
    typeof title === "string" ? title.toLowerCase().replace(/\s+/g, "-") : "";

  const updatedCandidate = await Candidate.findOneAndUpdate(
    { userId: currentUser._id, "projects.slug": oldSlug },
    {
      $set: {
        "projects.$.title": title,
        "projects.$.slug": newSlug,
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

  return redirect(`/my-profile`);
}
