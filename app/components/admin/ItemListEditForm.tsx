import { Pencil } from "lucide-react";
import { useFetcher, useActionData } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { useEffect } from "react";
import { toast } from "sonner";

export default function EditItemForm({
  itemId,
  location,
  prev,
  maxLength,
}: {
  itemId: string;
  location: string;
  prev?: string;
  maxLength?: number;
}) {
  let fetcher = useFetcher();
  const actionData = useActionData();

  useEffect(() => {
    if (fetcher.data) {
      if (fetcher.data.error) {
        // Handle validation error from backend
        toast.error(fetcher.data.error, {
          duration: Infinity,
        });
      } else if (fetcher.data.modifiedCount === 1) {
        toast.success("Updated " + prev + " successfully!");
      } else {
        toast.error("Failed to update " + prev, {
          duration: Infinity,
        });
      }
    }
  }, [fetcher.data]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Pencil className="text-blue h-5 cursor-pointer" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {location}</DialogTitle>
          <DialogDescription className="mb-4">
            Enter a new title for this {location}
          </DialogDescription>
          <fetcher.Form
            method="post"
            action={`/admin/${location}/edit/${itemId}`}
            className="flex flex-col gap-4"
          >
            <Input
              type="text"
              id="newtitle"
              name="newtitle"
              placeholder="New title"
              defaultValue={prev}
              maxLength={maxLength || 50}
              className="w-full"
            ></Input>
            {actionData?.error && (
              <div id="name-error" className="text-destructive text-sm">
                {actionData.error}
              </div>
            )}

            <div className="flex w-full flex-row gap-4">
              <DialogTrigger className="w-full" asChild>
                <Button type="reset" className="w-full" variant="outline">
                  Cancel
                </Button>
              </DialogTrigger>
              <DialogTrigger className="w-full" asChild>
                <Button type="submit" className="w-full">
                  Save changes
                </Button>
              </DialogTrigger>
            </div>
          </fetcher.Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
