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
import { useEffect } from "react";
import { toast } from "sonner";

export default function DeleteBookmarkForm1({
  itemId,
  prev,
}: {
  itemId: string;
  prev?: string;
}) {
  let fetcher = useFetcher();
  let busy = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.data) {
      if (fetcher.data.deletedCount === 1) {
        toast.success("Deleted " + prev + " successfully!");
      } else {
        toast.error("failed to delete " + prev, {
          duration: Infinity,
        });
      }
    }
  }, [fetcher.data]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Bookmark
          className="text-blue h-5 cursor-pointer"
          fill="currentColor"
        />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {prev
              ? `Are you sure you want to delete ${prev}?`
              : "Are you sure you want to delete this item?"}
          </DialogTitle>
          <DialogDescription className="mb-4">
            This will permanently delete this entry.
          </DialogDescription>
          <fetcher.Form
            method="post"
            action={`/bookmarks/delete/${itemId}`}
            className="flex flex-col gap-4"
          >
            <div className="flex w-full flex-row gap-4">
              <DialogTrigger className="w-full" asChild>
                <Button type="reset" className="w-full" variant="outline">
                  Cancel
                </Button>
              </DialogTrigger>
              <DialogTrigger className="w-full" asChild>
                <Button
                  type="submit"
                  className="w-full"
                  variant="destructive"
                  onSubmit={() => {
                    console.log("Deleting bookmark");
                  }}
                >
                  Delete
                </Button>
              </DialogTrigger>
            </div>
          </fetcher.Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
