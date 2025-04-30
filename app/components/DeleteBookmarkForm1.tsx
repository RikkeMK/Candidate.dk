import { Bookmark } from "lucide-react";
import { useFetcher } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface DeleteBookmarkForm1Props {
  itemId: string;
  prev?: string;
  onBookmarkRemoved?: () => void;
}

export default function DeleteBookmarkForm1({
  itemId,
  prev,
  onBookmarkRemoved,
}: DeleteBookmarkForm1Props) {
  let fetcher = useFetcher();
  let busy = fetcher.state !== "idle";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (fetcher.data) {
      // Check for success from the unified endpoint
      if (fetcher.data.ok) {
        toast.success("Removed " + prev + " from bookmarks!");

        // Close dialog
        setOpen(false);

        // Call the callback function if provided
        if (onBookmarkRemoved) {
          onBookmarkRemoved();
        }
      } else {
        toast.error("Failed to remove " + prev + " from bookmarks", {
          duration: 5000,
        });
      }
    }
  }, [fetcher.data, prev, onBookmarkRemoved]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Bookmark
          className="text-blue h-5 cursor-pointer"
          fill="currentColor"
        />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {prev ? `Remove ${prev} from bookmarks?` : "Remove from bookmarks?"}
          </DialogTitle>
          <DialogDescription className="mb-4">
            This will remove this candidate from your bookmarks.
          </DialogDescription>
          <fetcher.Form
            method="post"
            action={`/bookmarks/toggle/${itemId}`} // Use the exact path without extra processing
            className="flex flex-col gap-4"
          >
            {/* No need for the hidden input since the ID is in the URL */}
            <div className="flex w-full flex-row gap-4">
              <Button
                type="button"
                className="w-full"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="w-full"
                variant="destructive"
                disabled={busy}
              >
                Remove
              </Button>
            </div>
          </fetcher.Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
