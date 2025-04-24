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
import { getUser } from "~/services/auth.server";
import User from "~/db/models/User"; // Assuming you have a User model
import type { Route } from "./+types/edit-cover";

export default function EditCover() {
  const navigate = useNavigate();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate(-1);
      }}
    >
      <DialogContent>
        <DialogTitle>Update Cover Image</DialogTitle>
        <Form className="flex w-full flex-col gap-2" method="post">
          <Label>Image URL</Label>
          <p className="text-muted-foreground text-sm">
            Paste an image URL to use as your profile image.
          </p>
          <Input
            type="text"
            id="cover"
            name="cover"
            placeholder="Image URL"
            className="w-full"
          />
          <div className="flex w-full flex-row gap-4">
            <DialogTrigger className="w-full" asChild>
              <Button type="reset" className="w-full" variant="outline">
                Cancel
              </Button>
            </DialogTrigger>
            <Button type="submit" className="w-full">
              Save Image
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
  const userId = await getUser(request);
  if (!userId) {
    return redirect("/signin");
  }

  // Find the user by ID
  const user = await User.findById(userId);
  if (!user) {
    throw new Response("User not found", { status: 404 });
  }

  // Get form data from the request
  const formData = await request.formData();
  const cover = formData.get("cover") as string | null;
  console.log("Form data:", { cover });

  // Update the user's cover
  user.cover = cover || undefined;

  // Save the updated user document
  await user.save();

  // Redirect back to the profile page
  // Adjust the redirect path based on your application's routes
  return redirect(`/recruiter/${id}`);
}
