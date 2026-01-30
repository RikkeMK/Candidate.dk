import { useState, useEffect, useRef } from "react";
import { Bookmark } from "lucide-react";
import { useFetcher } from "react-router";
import { toast } from "sonner";

// typescript usage
interface BookmarkToggleProps {
  candidateId: string;
  isBookmarked: boolean;
  candidateName?: string;
  className?: string;
}

export default function BookmarkToggle({
  candidateId,
  isBookmarked,
  candidateName = "this candidate",
  className = "",
}: BookmarkToggleProps) { // typescript usage
  const fetcher = useFetcher();
  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const busy = fetcher.state !== "idle";
  const hasSubmitted = useRef(false);

  // Update local state when prop changes
  useEffect(() => {
    setBookmarked(isBookmarked);
  }, [isBookmarked]);

  // Track when user submits the form
  useEffect(() => {
    if (fetcher.state === "submitting") {
      hasSubmitted.current = true;
    }
  }, [fetcher.state]);

  // Show toast only after user submission
  useEffect(() => {
    if (hasSubmitted.current && fetcher.state === "idle" && fetcher.data) {
      hasSubmitted.current = false; // Reset flag

      if (fetcher.data.ok) {
        setBookmarked(fetcher.data.isBookmarked);
        if (fetcher.data.isBookmarked) {
          toast.success(`Added ${candidateName} to bookmarks!`);
        } else {
          toast.success(`Removed ${candidateName} from bookmarks!`);
        }
      } else {
        toast.error(
          `Failed to ${bookmarked ? "remove" : "add"} ${candidateName} ${
            bookmarked ? "from" : "to"
          } bookmarks`,
          { duration: 5000 },
        );
      }
    }
  }, [fetcher.state, fetcher.data, candidateName, bookmarked]);

  const handleClick = (e: React.MouseEvent) => { // typescript usage
    e.stopPropagation(); // Prevent accordion toggle
  };

  return (
    <fetcher.Form
      method="post"
      action={`/bookmarks/toggle/${candidateId}`}
      onClick={handleClick}
    >
      <button
        type="submit"
        className={`p-2 transition-colors ${
          bookmarked ? "text-blue-600" : "text-gray-400"
        } rounded hover:bg-gray-100 hover:text-blue-600 ${className}`}
        aria-label={
          bookmarked
            ? `Remove ${candidateName} from bookmarks`
            : `Bookmark ${candidateName}`
        }
        disabled={busy}
      >
        <Bookmark
          className="h-5 w-5"
          fill={bookmarked ? "currentColor" : "none"}
        />
      </button>
    </fetcher.Form>
  );
}
