import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/recruiterInfo";
import { data, Form, redirect } from "react-router";
import Recruiter from "~/db/models/Recruiter";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Checkbox } from "~/components/ui/checkbox";
import { Button } from "~/components/ui/button";
import User from "~/db/models/User";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserFromSession(request);
  const userId = await User.findById(user._id);
  if (!userId) {
    return redirect("/signin");
  }

  // Redirect the user if they are not a recruiter
  if (userId.role !== "recruiter") {
    return redirect("/onboarding/role");
  }

  // Find the recruiter document for the user in the database (if there is one)
  const recruiter = await Recruiter.findOne({ userId: user._id }).lean();

  // Return the recruiter document if it exists, otherwise return null
  return {
    recruiter: recruiter
      ? { ...recruiter, id: recruiter._id.toString() }
      : null,
  };
}

export default function RecruiterInfo({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { recruiter } = loaderData;
  return (
    <>
      <div className="w-11/12 mx-auto py-20">
        <div className="">
          <h1 className="text-2xl font-bold text-center">
            Update your company information
          </h1>
          <p className="text-center mt-4 font-light italic">
            Please update your company information below.
          </p>
          <p className="text-center font-light italic">
            Fields marked with * are required. Other fields are optional.
          </p>
        </div>

        {/* Recruiter information form */}
        <Form
          method="post"
          className="max-w-xl flex flex-col mx-auto mt-8 space-y-4"
        >
          <label htmlFor="companyName">
            Company Name*
            <Input
              type="text"
              name="companyName"
              required
              defaultValue={recruiter?.companyName || ""}
              placeholder="Type your company name here..."
              className="w-full"
            />
          </label>
          <label htmlFor="phoneNumber">
            Phone Number
            <Input
              type="text"
              name="phoneNumber"
              defaultValue={recruiter?.phoneNumber || ""}
              placeholder="Type your company name here..."
              className="w-full"
            />
          </label>
          <label htmlFor="city">
            City*
            <Input
              type="text"
              name="city"
              required
              defaultValue={recruiter?.address?.city || ""}
              placeholder="Type your city name here..."
              className="w-full"
            />
          </label>
          <label htmlFor="street">
            Street Name*
            <Input
              type="text"
              name="street"
              required
              defaultValue={recruiter?.address?.street || ""}
              placeholder="Type your street name here..."
              className="w-full"
            />
          </label>
          <label htmlFor="postalCode">
            Postal Code*
            <Input
              type="text"
              name="postalCode"
              required
              defaultValue={recruiter?.address?.postalCode || ""}
              placeholder="Type your postal code here..."
              className="w-full"
            />
          </label>
          <label htmlFor="description">
            Description
            <Textarea
              name="description"
              defaultValue={recruiter?.description || ""}
              placeholder="Type your company description code here..."
              className="w-full"
            />
          </label>
          <div className="flex flex-col">
            <label htmlFor="visible">Visible to candidates?</label>
            <Checkbox
              name="visible"
              defaultChecked={recruiter?.visible || false}
              className="size-5"
            />
          </div>

          {/* Submit button */}
          <div className=" mt-4 flex items-center gap-4 ">
            <Button type="submit" className="">
              Continue
            </Button>
            {/* Show error message if there is one */}
            {actionData?.error ? (
              <div className="text-red-600">
                <p>{actionData?.error}</p>
              </div>
            ) : null}
          </div>
        </Form>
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
    // Get the form data
    const formData = await request.formData();
    const formValues = Object.fromEntries(formData);

    // Extract fields from form data
    const { companyName, phoneNumber, city, street, postalCode, description } =
      formValues;

    // Validate required fields
    if (!companyName || !city || !street || !postalCode) {
      throw new Error("Please fill out all required fields");
    }

    // Create recruiter data object to fill the recruiter document model
    const recruiterData = {
      userId: user._id,
      adminVerified: false,
      companyName,
      phoneNumber,
      description,
      visible: formValues.visible === "on", // Convert checkbox value to boolean
      address: {
        city,
        street,
        postalCode,
      },
    };

    // Find the recruiter profile for the user
    const recruiter = await Recruiter.findOne({ userId: user._id });

    // If the recruiter profile doesn't exist, create a new one
    if (!recruiter) {
      await Recruiter.create(recruiterData);
    }

    // If the recruiter profile exists, update it
    if (recruiter) {
      await Recruiter.findByIdAndUpdate(recruiter._id, recruiterData);
    }

    // Update the user's onboarded status
    await User.findByIdAndUpdate(user._id, { onboarded: true });

    // Redirect the user to the home page
    return redirect("/");
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
