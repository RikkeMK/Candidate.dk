import { Trash } from "lucide-react";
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

export default function DeleteItemForm({
  itemId,
  location,
  prev,
}: {
  itemId: string;
  location: string;
  prev?: string;
}) {
  let fetcher = useFetcher();
  let busy = fetcher.state !== "idle";

  return (
    <Dialog>
      <DialogTrigger>
        <Trash className="text-destructive h-5" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {prev
              ? `Are you sure you want to delete ${prev}?`
              : "Are you sure you want to delete this item?"}
          </DialogTitle>
          <DialogDescription>
            <p className="mb-4">This will permanently delete this entry</p>
            <fetcher.Form
              method="post"
              action={`/admin/${location}/delete/${itemId}`}
              className="flex flex-col gap-4"
            >
              <div className="w-full flex flex-row gap-4">
                <DialogTrigger className="w-full">
                  <Button type="reset" className="w-full" variant="outline">
                    Cancel
                  </Button>
                </DialogTrigger>
                <DialogTrigger className="w-full">
                  <Button
                    type="submit"
                    className="w-full"
                    variant="destructive"
                  >
                    Delete
                  </Button>
                </DialogTrigger>
              </div>
            </fetcher.Form>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
