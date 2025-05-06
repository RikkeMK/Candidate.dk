import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import {
  Form,
  useActionData,
  useNavigate,
  useLocation,
  useNavigation,
} from "react-router";
import { useState, useRef, useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "~/components/ui/button";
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
  // Get action data which may contain errors or success response
  const actionData = useActionData<{ error?: string; success?: string }>();
  // Add state to track dialog open state
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // When dialog closes, navigate to the same location to clear action data
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);

    if (!isOpen) {
      // Reset form
      if (formRef.current) {
        formRef.current.reset();
      }

      // Navigate to the same URL to clear action data
      // Using replace: true means it won't affect browser history
      navigate(location.pathname, { replace: true });
    }
  };

  // Close dialog when form submission is successful
  useEffect(() => {
    if (actionData?.success && navigation.state === "idle") {
      setOpen(false);
    }
  }, [actionData, navigation.state]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button type="button">Add {label}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription className="mb-4">{dialogDesc}</DialogDescription>
          <Form
            className="flex w-full flex-col gap-2"
            method="post"
            ref={formRef}
          >
            <div className="space-y-1">
              <Input
                type="text"
                id={`new${label}`}
                name={`new${label}`}
                placeholder={`${label} name`}
                maxLength={maxLength === null ? undefined : maxLength}
                className="w-full"
                aria-invalid={open && actionData?.error ? true : undefined}
                aria-errormessage={
                  open && actionData?.error ? "name-error" : undefined
                }
              />
              {open && actionData?.error && (
                <div id="name-error" className="text-destructive text-sm">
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
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  "Add"
                )}
              </Button>
              <DialogTrigger className="w-full" asChild>
                <Button type="submit" className="w-full">
                  Add {label}
                </Button>
              </DialogTrigger>
            </div>
          </Form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
