import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Form } from "react-router";
import { Input } from "~/components/ui/input";

export default function AdminItemListAddButton({
  label,
  dialogTitle,
  dialogDesc,
  maxLength = 50,
}: {
  label: string;
  dialogTitle: string;
  dialogDesc: string;
  maxLength?: number | null;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" className="capitalize">
          add {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription className="mb-4">{dialogDesc}</DialogDescription>
          <Form className="flex w-full flex-col gap-2" method="post">
            <Input
              type="text"
              id={`new${label}`}
              name={`new${label}`}
              placeholder={`${label} name`}
              maxLength={maxLength === null ? undefined : maxLength}
              className="w-full"
            ></Input>
            <div className="flex w-full flex-row gap-4">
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
          </Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
