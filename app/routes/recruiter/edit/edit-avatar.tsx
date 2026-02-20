import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Form, redirect, useNavigate } from "react-router";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { requireRecruiter } from "~/services/auth.server";
import User from "~/db/models/User";
import { serialize } from "~/lib/serialize.server";
import type { Route } from "./+types/edit-avatar";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRecruiter(request);

  return serialize({ avatar: user.avatar || "" });
}

export default function EditAvatar({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const { avatar } = loaderData;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate(-1);
      }}
    >
      <DialogContent>
        <DialogTitle>Update profile image</DialogTitle>
        <Form className="flex w-full flex-col gap-2" method="post">
          <Label>Image URL</Label>
          <p className="text-muted-foreground text-sm">
            Paste an image URL to use as your profile image.
          </p>
          <Input
            type="text"
            id="avatar"
            name="avatar"
            placeholder="Image URL"
            className="w-full"
            defaultValue={avatar}
          />
          <div className="flex w-full flex-row gap-4">
            <DialogTrigger className="w-full" asChild>
              <Button type="reset" className="w-full" variant="outline">
                Cancel
              </Button>
            </DialogTrigger>
            <Button type="submit" className="w-full">
              Save image
            </Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const { id } = params;
  // Get the current user ID from the session
  const user = await requireRecruiter(request);

  // Find the user by ID
  const currentUser = await User.findById(user._id);
  if (!currentUser) {
    throw new Response("User not found", { status: 404 });
  }

  // Get form data from the request
  const formData = await request.formData();
  const avatar = formData.get("avatar") as string | null;
  console.log("Form data:", { avatar });

  // Update the user's avatar
  currentUser.avatar = avatar || undefined;

  // Save the updated user document
  await currentUser.save();

  // Redirect back to the profile page
  // Adjust the redirect path based on your application's routes
  return redirect(`/recruiter/${id}`);
}
