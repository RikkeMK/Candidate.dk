import { Edit2 } from "lucide-react";
import { useFetcher } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

export default function EditItemForm({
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
      <DialogTrigger asChild>
        <Edit2 className="fill-blue text-blue h-5 cursor-pointer" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit skill</DialogTitle>
          <DialogDescription className="mb-4">
            Enter a new title for this item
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
              maxLength={50}
              className="w-full"
            ></Input>

            <div className="w-full flex flex-row gap-4">
              <DialogTrigger className="w-full" asChild>
                <Button type="reset" className="w-full" variant="outline">
                  Cancel
                </Button>
              </DialogTrigger>
              <DialogTrigger className="w-full" asChild>
                <Button type="submit" className="w-full">
                  Submit
                </Button>
              </DialogTrigger>
            </div>
          </fetcher.Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
