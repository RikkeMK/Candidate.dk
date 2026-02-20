import { requireRecruiter } from "~/services/auth.server";
import { serialize } from "~/lib/serialize.server";
import type { Route } from "./+types/recruiterInfo";
import { data, Form, redirect } from "react-router";
import Recruiter from "~/db/models/Recruiter";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Checkbox } from "~/components/ui/checkbox";
import { Button } from "~/components/ui/button";
import User from "~/db/models/User";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRecruiter(request);

  // Redirect the user if they are not a recruiter
  if (user.role !== "recruiter") {
    return redirect("/onboarding/role");
  }

  // Find the recruiter document for the user in the database (if there is one)
  const recruiter = await Recruiter.findOne({ userId: user._id }).lean();

  // Return the recruiter document if it exists, otherwise return null
  return serialize({
    recruiter: recruiter
      ? { ...recruiter, id: recruiter._id.toString() }
      : null,
  });
}

export default function RecruiterInfo({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { recruiter } = loaderData;

  const hasRequired = Boolean(
    recruiter?.companyName &&
    recruiter.address?.city &&
    recruiter.address.street &&
    recruiter.address.postalCode,
  );

  const title = hasRequired
    ? "Update additional company information"
    : "Update your company information";
  const subtitle = hasRequired
    ? "Please complete the optional fields below to enhance your profile."
    : "Please update your company information below.";
  const hint = hasRequired
    ? "Only optional fields are shown."
    : "Fields marked with * are required. Other fields are optional.";

  return (
    <div className="mx-auto w-11/12 py-20">
      <h1 className="text-center text-2xl font-bold">{title}</h1>
      <p className="mt-4 text-center font-light italic">{subtitle}</p>
      <p className="text-center font-light italic">{hint}</p>

      <Form
        method="post"
        className="mx-auto mt-8 flex max-w-xl flex-col space-y-4"
      >
        {!hasRequired && (
          <>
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
          </>
        )}

        <label htmlFor="phoneNumber">
          Phone Number
          <Input
            type="text"
            name="phoneNumber"
            defaultValue={recruiter?.phoneNumber || ""}
            placeholder="Type your phone number here..."
            className="w-full"
          />
        </label>
        <label htmlFor="description">
          Description
          <Textarea
            name="description"
            defaultValue={recruiter?.description || ""}
            placeholder="Type your company description here..."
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

        <div className="mt-4 flex items-center gap-4">
          <Button type="submit">Continue</Button>
          {actionData?.error && (
            <div className="text-red-600">
              <p>{actionData.error}</p>
            </div>
          )}
        </div>
      </Form>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireRecruiter(request);

  try {
    const formData = await request.formData();
    const formValues = Object.fromEntries(formData);
    let { companyName, phoneNumber, city, street, postalCode, description } =
      formValues;
    const visible = formValues.visible === "on";

    const existingRecruiter = await Recruiter.findOne({ userId: user._id });

    // If recruiter already has all required fields, reuse them
    if (
      existingRecruiter &&
      existingRecruiter.companyName &&
      existingRecruiter.address?.city &&
      existingRecruiter.address?.street &&
      existingRecruiter.address?.postalCode
    ) {
      companyName = existingRecruiter.companyName;
      city = existingRecruiter.address.city;
      street = existingRecruiter.address.street;
      postalCode = existingRecruiter.address.postalCode;
    } else {
      if (!companyName || !city || !street || !postalCode) {
        throw new Error("Please fill out all required fields");
      }
    }

    const recruiterData = {
      userId: user._id,
      adminVerified: false,
      companyName,
      phoneNumber: phoneNumber || "",
      description: description || "",
      visible,
      address: { city, street, postalCode },
    };

    if (!existingRecruiter) {
      await Recruiter.create(recruiterData);
    } else {
      await Recruiter.findByIdAndUpdate(existingRecruiter._id, recruiterData);
    }

    await User.findByIdAndUpdate(user._id, { onboarded: true });
    return redirect("/");
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
