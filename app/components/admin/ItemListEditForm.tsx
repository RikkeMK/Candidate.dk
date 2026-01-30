import { Pencil } from "lucide-react";
import { useFetcher } from "react-router";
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
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";

export default function EditItemForm({
  itemId,
  location,
  prev,
  maxLength,
}: { // typescript usage
  itemId: string;
  location: string;
  prev?: string;
  maxLength?: number;
}) {
  const [open, setOpen] = useState(false);
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";

  // Close dialog on success, show toast
  useEffect(() => {
    if (fetcher.data?.success) {
      toast.success(fetcher.data.success);
      setOpen(false);
    }
  }, [fetcher.data]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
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
            <div className="space-y-1">
              <Input
                type="text"
                id="newtitle"
                name="newtitle"
                placeholder="New title"
                defaultValue={prev}
                maxLength={maxLength || 50}
                className="w-full"
                aria-invalid={fetcher.data?.error ? true : undefined}
                aria-errormessage={
                  fetcher.data?.error ? "edit-name-error" : undefined
                }
              />

              {/* Display error message under input} */}
              {fetcher.data?.error && (
                <div id="edit-name-error" className="text-destructive text-sm">
                  {fetcher.data.error}
                </div>
              )}
            </div>

            <div className="flex w-full flex-row gap-4">
              <Button
                type="button"
                className="w-full"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </div>
          </fetcher.Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
