import { Trash } from "lucide-react";
import { useFetcher } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";

export default function DeleteItemForm({
  userId,
  prev,
}: { // typescript usage
  userId: string;
  prev?: string;
}) {
  let fetcher = useFetcher();
  let busy = fetcher.state !== "idle";

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Trash className="text-destructive hover:text-destructive/60 h-5 cursor-pointer" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {prev
              ? `Are you sure you want to delete ${prev}?`
              : "Are you sure you want to delete this item?"}
          </DialogTitle>
          <DialogDescription className="mb-4">
            This will permanently delete this entry
          </DialogDescription>
          <fetcher.Form
            method="post"
            action={`/admin/deleteuser/${userId}`}
            className="flex flex-col gap-4"
          >
            <div className="flex w-full flex-row gap-4">
              <DialogTrigger className="w-full" asChild>
                <Button type="reset" className="w-full" variant="outline">
                  Cancel
                </Button>
              </DialogTrigger>
              <DialogTrigger className="w-full" asChild>
                <Button type="submit" className="w-full" variant="destructive">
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
