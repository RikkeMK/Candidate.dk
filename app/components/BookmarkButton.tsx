import { useState, useEffect } from "react";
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
import { toast } from "sonner";

// typescript usage
interface BookmarkButtonProps {
  candidateId: string;
  isBookmarked: boolean;
  candidateName?: string;
  className?: string;
}

export default function BookmarkButton({
  candidateId,
  isBookmarked,
  candidateName = "this candidate",
  className = "",
}: BookmarkButtonProps) { // typescript usage
  const fetcher = useFetcher();
  const [open, setOpen] = useState(false);
  const busy = fetcher.state !== "idle";

  // Show toast messages
  useEffect(() => {
    if (fetcher.data) {
      if (fetcher.data.ok) {
        if (fetcher.data.isBookmarked) {
          toast.success(`Added ${candidateName} to bookmarks!`);
        } else {
          toast.success(`Removed ${candidateName} from bookmarks!`);
          setOpen(false);
        }
      } else {
        toast.error(
          `Failed to ${isBookmarked ? "remove" : "add"} ${candidateName} ${
            isBookmarked ? "from" : "to"
          } bookmarks`,
          { duration: 5000 },
        );
      }
    }
  }, [fetcher.data, candidateName]);

  // If already bookmarked, show remove dialog
  if (isBookmarked) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button type="button">
            <Bookmark
              className={`h-5 w-5 cursor-pointer text-blue-600 ${className}`}
              fill="currentColor"
            />
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {candidateName} from bookmarks?</DialogTitle>
            <DialogDescription className="mb-4">
              This will remove this candidate from your bookmarks.
            </DialogDescription>
            <div className="flex flex-col gap-4">
              <div className="flex w-full flex-row gap-4">
                <Button
                  type="button"
                  className="w-full"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  aria-label={`Cancel removing ${candidateName} from bookmarks`}
                >
                  Cancel
                </Button>
                <fetcher.Form
                  className="w-full"
                  method="post"
                  action={`/bookmarks/toggle/${candidateId}`}
                >
                  <Button
                    type="submit"
                    className="w-full"
                    variant="destructive"
                    disabled={busy}
                    aria-label={`Remove ${candidateName} from bookmarks`}
                  >
                    Remove
                  </Button>
                </fetcher.Form>
              </div>
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  // If not bookmarked, show simple add button
  return (
    <fetcher.Form method="post" action={`/bookmarks/toggle/${candidateId}`}>
      <button
        type="submit"
        className={`text-gray-400 transition-colors hover:text-blue-600 ${className}`}
        aria-label={`Bookmark ${candidateName}`}
        disabled={busy}
      >
        <Bookmark className="h-5 w-5" fill="none" />
      </button>
    </fetcher.Form>
  );
}
