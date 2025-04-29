import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Button } from "./ui/button";
import { Form, useActionData } from "react-router";
import { Input } from "./ui/input";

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
  // Get action data which may contain errors
  const actionData = useActionData<{ error?: string }>();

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
            <div className="space-y-1">
              <Input
                type="text"
                id={`new${label}`}
                name={`new${label}`}
                placeholder={`${label} name`}
                maxLength={maxLength === null ? undefined : maxLength}
                className="w-full"
                aria-invalid={actionData?.error ? true : undefined}
                aria-errormessage={actionData?.error ? "name-error" : undefined}
              />
              {actionData?.error && (
                <div id="name-error" className="text-sm text-destructive">
                  {actionData.error}
                </div>
              )}
            </div>
            <div className="flex w-full flex-row gap-4">
              <DialogTrigger className="w-full" asChild>
                <Button type="reset" className="w-full" variant="outline">
                  Cancel
                </Button>
              </DialogTrigger>
              <Button type="submit" className="w-full">
                Submit
              </Button>
            </div>
          </Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
