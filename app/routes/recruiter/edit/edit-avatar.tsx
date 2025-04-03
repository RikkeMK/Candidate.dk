import { getUser } from "~/services/auth.server";
import { redirect } from "react-router";
import Recruiter from "~/db/models/Recruiter";
import type { Route } from "../+types/recruiter-profile";

export async function action({ request }: Route.ActionArgs) {
  console.log("Avatar Upload Action Hit");
  //   try {
  //     const currentUser = await getUser(request);
  //     if (!currentUser) return redirect("/signin");
  //     const formData = await request.formData();
  //     const avatarFile = formData.get("avatar") as File;
  //     if (!avatarFile) throw new Error("No avatar file provided");
  //     // Upload the image to a storage service
  //     const uploadedAvatarUrl = await uploadImage(avatarFile);
  //     // Update user profile with new avatar
  //     const updatedRecruiter = await Recruiter.findOneAndUpdate(
  //       { userId: currentUser._id },
  //       { avatar: uploadedAvatarUrl },
  //       { new: true },
  //     );
  //     console.log("✅ Avatar Updated:", updatedRecruiter);
  //     return redirect("/recruiter");
  //   } catch (err) {
  //     console.error("❌ Avatar Upload Error:", err);
  //     throw err;
  //   }
}
