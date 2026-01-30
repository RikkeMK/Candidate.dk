import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Form, useActionData, useNavigation } from "react-router";
import { useState, useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

// typescript usageZ
export default function AdminItemListAddButton({
  label,
  dialogTitle,
  dialogDesc,
  maxLength = 50,
}: { // typescript usage
  label: string;
  dialogTitle: string;
  dialogDesc: string;
  maxLength?: number | null;
}) {
  // Add state to track dialog open state
  const [open, setOpen] = useState(false);
  const navigation = useNavigation();
  const actionData = useActionData();
  const isSubmitting = navigation.state === "submitting";

  // Close dialog when form submission is successful
  useEffect(() => {
    if (actionData?.success && navigation.state === "idle") {
      setOpen(false);
    }
  }, [actionData, navigation.state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button">Add {label}</Button>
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
                placeholder={`${label.charAt(0).toUpperCase() + label.slice(1)} title`}
                maxLength={maxLength === null ? undefined : maxLength}
                className="w-full"
                aria-invalid={actionData?.error ? true : undefined}
                aria-errormessage={actionData?.error ? "name-error" : undefined}
              />
              {actionData?.error && (
                <div id="name-error" className="text-destructive text-sm">
                  {actionData.error}
                </div>
              )}
            </div>
            <div className="flex w-full flex-row gap-4">
              <Button
                type="button"
                className="w-full"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  `Add ${label}`
                )}
              </Button>
            </div>
          </Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
