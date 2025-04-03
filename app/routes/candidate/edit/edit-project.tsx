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
import { getUserFromSession } from "~/services/auth.server";

export async function loader({ request, params }: Route.LoaderArgs) {
  // Get the current user from the session
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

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
        if (!open) navigate(-1);
      }}
    >
      <DialogContent>
        <DialogTitle>Edit project</DialogTitle>
        <Form className="flex w-full flex-col gap-2" method="post">
          <input type="hidden" name="oldSlug" value={project.slug ?? ""} />
          <Label>Title</Label>
          <Input
            type="text"
            id="title"
            name="title"
            placeholder="Title"
            defaultValue={project.title || ""}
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
            defaultValue={project.image || ""}
            className="w-full"
          />
          <Label>Description</Label>
          <Input
            type="text"
            id="description"
            name="description"
            placeholder="Description"
            defaultValue={project.description || ""}
            maxLength={200}
            className="w-full"
          />
          <Label>Link</Label>
          <Input
            type="text"
            id="link"
            name="link"
            placeholder="Link"
            defaultValue={project.link || ""}
            maxLength={200}
            className="w-full"
          />
          <div className="flex w-full flex-row gap-4">
            <DialogTrigger className="w-full" asChild>
              <Button type="reset" className="w-full" variant="outline">
                Cancel
              </Button>
            </DialogTrigger>
            <Button type="submit" className="w-full">
              Save changes
            </Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// I'm not sure if this is the best way to handle the update, but it seems to be working for now without angering the typescript overlords.
export async function action({ request }: { request: Request }) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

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
