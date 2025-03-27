import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/role";
import User from "~/db/models/User";
import { data, Form, redirect } from "react-router";
import { Input } from "~/components/ui/input";
import { UserPen, UserSearch } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserFromSession(request);
  const userId = await User.findById(user._id);
  if (!userId) {
    return redirect("/signin");
  }
  if (userId.role === "recruiter") {
    return redirect("/onboarding/recruiter-info");
  } else if (userId.role === "candidate") {
    return redirect("/onboarding/candidate-info");
  }

  return {
    user: {
      firstName: userId.firstName,
      lastName: userId.lastName,
      role: userId.role,
    },
  };
}

export default function Role({ loaderData, actionData }: Route.ComponentProps) {
  const { user } = loaderData;
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  return (
    <>
      <div className="w-11/12 mx-auto pt-20">
        <div className=" flex flex-col space-y-4 items-center">
          <h1 className="text-2xl font-bold text-center mb-8">
            Hello{" "}
            <span>
              {user.firstName} {user.lastName}
            </span>
          </h1>
          <div className="flex items-center gap-2 justify-center mb-8">
            <p className="text-xl">Welcome to</p>
            <img
              src="/public/logos/logo-full.svg"
              className="w-40"
              alt="logo"
            />
          </div>
          <p className="font-light italic">
            First of all, we need to know if you are joining us as a candidate
            or a recruiter.
          </p>
          <p className="font-light italic">Please select your role below:</p>
        </div>
        <Form method="post" className=" flex flex-col gap-14 items-center mt-8">
          <div className="flex gap-4 justify-center">
            <label className="">
              <input
                type="radio"
                name="role"
                value="candidate"
                className="peer hidden"
                onChange={(e) => setSelectedRole(e.target.value)}
              />
              <p className="peer-checked:bg-blue bg-gray rounded-md p-8 md:p-14 transition-colors peer-checked:text-white flex items-center flex-col gap-2 drop-shadow-md ">
                <UserPen size={24} className="" />
                <span>Candidate</span>
              </p>
            </label>
            <label className="">
              <input
                type="radio"
                name="role"
                value="recruiter"
                className="peer hidden"
                onChange={(e) => setSelectedRole(e.target.value)}
              />
              <p className="peer-checked:bg-blue bg-gray rounded-md p-8 md:p-14 transition-colors peer-checked:text-white flex items-center flex-col gap-2 drop-shadow-md ">
                <UserSearch size={24} className="" />
                <span>Recruiter</span>
              </p>
            </label>
          </div>
          <Button type="submit" disabled={!selectedRole} className="w-40">
            Continue
          </Button>
        </Form>

        {selectedRole === "candidate" && (
          <div className="max-w-2xl mx-auto mt-8">
            <p className="font-light italic">
              With a candidate profile, you can set up your profile to show off
              your skills and projects to potential employers.
            </p>
          </div>
        )}

        {selectedRole === "recruiter" && (
          <div className="max-w-2xl mx-auto mt-8">
            <p className="font-light italic">
              With a recruiter profile, you can create job postings and search
              for candidates to fill your open positions.
            </p>
          </div>
        )}

        {/* Show error message if there is one */}
        {actionData?.error ? (
          <div className="text-red-600">
            <p>{actionData?.error}</p>
          </div>
        ) : null}
      </div>
    </>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

  try {
    // Get the role from the form data
    const formData = await request.formData();
    const role = formData.get("role");

    // update the user's role in the database
    await User.findByIdAndUpdate(user._id, { role });

    // Redirect the user to the next step in the onboarding process
    if (role === "recruiter") {
      return redirect("/onboarding/recruiter-info");
    } else if (role === "candidate") {
      return redirect("/onboarding/candidate-info");
    }
  } catch (error) {
    console.error(error);
    return data({ error: "An error occurred. Please try again." });
  }
}
