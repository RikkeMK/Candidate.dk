import { Edit2, Trash } from "lucide-react";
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
}: {
  itemId: string;
  location: string;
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
          <DialogTitle>Are you sure you want to delete this item?</DialogTitle>
          <DialogDescription>
            <fetcher.Form
              method="post"
              action={`/admin/${location}/delete/${itemId}`}
              className="flex flex-col gap-4"
            >
              <div className="w-full flex flex-row gap-4">
                <DialogTrigger className="w-full">
                  <Button
                    type="submit"
                    className="w-full"
                    variant="destructive"
                  >
                    Delete
                  </Button>
                </DialogTrigger>
                <DialogTrigger className="w-full">
                  <Button type="reset" className="w-full" variant="outline">
                    Cancel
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
