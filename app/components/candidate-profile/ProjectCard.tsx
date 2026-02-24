import { useState } from "react";
import { Link, useFetcher } from "react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { CirclePlus, Link2, LoaderCircle, Pencil, Trash } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";

interface Project {
  slug?: string;
  image?: string;
  title?: string;
  description?: string;
}

interface ProjectCardProps {
  project: Project;
  editable?: boolean;
}

export default function ProjectCard({
  project,
  editable = false,
}: ProjectCardProps) {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";
  const [isDeleteHovered, setIsDeleteHovered] = useState(false);

  return (
    <Card className="group relative h-84 overflow-hidden p-0">
      {!editable && (
        <div className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/40 p-1.5 opacity-70 transition-opacity duration-200 group-hover:opacity-100">
          <Link2 className="h-5 w-5 text-white" />
        </div>
      )}
      <div className="h-50">
        <img
          src={project.image || "https://placehold.co/600x400"}
          alt="Project Image"
          className="h-full w-full object-cover"
        />
      </div>
      <CardHeader className="grid grid-rows-[auto_1fr]">
        <CardTitle>{project.title || "Card Title"}</CardTitle>
        <CardDescription className="overflow-hidden break-words whitespace-normal">
          {project.description || "Card Description"}
        </CardDescription>
      </CardHeader>

      {editable && (
        <div>
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 ${
              isDeleteHovered ? "" : "group-hover:opacity-100"
            }`}
          >
            <div className="absolute inset-0 rounded-xl bg-black/20" />
            <Pencil className="relative z-10 h-6 w-6 text-white" />
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                disabled={isSubmitting}
                aria-label="Delete project"
                title="Delete project"
                onPointerEnter={() => setIsDeleteHovered(true)}
                onPointerLeave={() => setIsDeleteHovered(false)}
                onFocus={() => setIsDeleteHovered(true)}
                onBlur={() => setIsDeleteHovered(false)}
                className="bg-gray absolute top-2 right-2 z-20 flex cursor-pointer gap-2 rounded-full p-2 text-red-500 hover:text-red-700"
              >
                <Trash className="h-5 w-5" />
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete project</DialogTitle>
              </DialogHeader>
              <p>Are you sure you want to delete "{project.title}"?</p>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (!project.slug) return;

                    const formData = new FormData();
                    formData.set("action", "delete");
                    fetcher.submit(formData, {
                      method: "post",
                      action: `/my-profile/edit-project/${project.slug}`,
                      preventScrollReset: true,
                    });
                  }}
                  disabled={isSubmitting || !project.slug}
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
      )}
      {editable && (
        <Link
          to={`edit-project/${project.slug}`}
          className="absolute inset-0 cursor-pointer"
          preventScrollReset
        />
      )}
    </Card>
  );
}

export function AddProjectCard() {
  return (
    <Card className="group relative h-84 overflow-hidden rounded-lg">
      <CardContent className="hover:gray flex h-full flex-col items-center justify-center gap-1 p-1 text-black">
        <CirclePlus />
        <p>Add new project</p>
      </CardContent>
      <Link
        to="add-project"
        preventScrollReset
        className="absolute inset-0 cursor-pointer"
      />
    </Card>
  );
}
