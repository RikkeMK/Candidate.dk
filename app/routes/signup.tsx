import { data, Form, Link } from "react-router";
import { useState } from "react";
import { UserSearch, UserPen } from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import User from "~/db/models/User";
import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import { redirect } from "react-router";
import type { Route } from "./+types/signup";

export default function Signup({ actionData }: Route.ComponentProps) {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center">
      {/* Section to choose a user role */}
      <h1 className="text-2xl font-bold mb-6">Sign Up</h1>
      <h2 className="text-xl font-semibold mb-6">Choose a role</h2>

      <div className="mb-8">
        <div className="flex justify-center space-x-4">
          <button
            type="button"
            className={`p-8 border flex flex-col items-center rounded-lg drop-shadow-md ${selectedRole === "candidate" ? "bg-blue text-white" : "bg-gray "}`}
            onClick={() => setSelectedRole("candidate")}
          >
            <UserPen size={24} className="" />
            <h3 className="font-medium">Candidate</h3>
          </button>

          <button
            type="button"
            className={`p-8 border flex flex-col items-center rounded-lg drop-shadow-md ${selectedRole === "recruiter" ? "bg-blue text-white" : "bg-gray "}`}
            onClick={() => setSelectedRole("recruiter")}
          >
            <UserSearch size={24} className="" />
            <h3 className="font-medium">Recruiter</h3>
          </button>
        </div>
      </div>

      {/* Candidate form */}
      {selectedRole === "candidate" && (
        <div className=" w-11/12 mx-auto max-w-md">
          <h2 className="text-lg font-semibold mb-2 text-center">
            Join as a Candidate
          </h2>
          <p className="mb-4 font-light text-sm text-center ">
            Show off your skills and experience to potential employers.
          </p>
          <div className="flex flex-col space-y-4">
            <Form method="post" className="flex flex-col space-y-4">
              <input type="hidden" name="role" value={selectedRole} />
              <label htmlFor="firstName">
                First Name
                <Input
                  type="text"
                  name="firstName"
                  placeholder="Type your first name here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="lastName">
                Last Name
                <Input
                  type="text"
                  name="lastName"
                  placeholder="Type your last name here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="email">
                Email
                <Input
                  type="email"
                  name="email"
                  placeholder="Type your email here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="password">
                Password
                <Input
                  type="password"
                  name="password"
                  placeholder="Type your password here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="confirmPassword">
                Confirm Password
                <Input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password here..."
                  className="w-full"
                />
              </label>
              <div className="flex items-center justify-between">
                <Button type="submit" className="self-start">
                  Sign up
                </Button>
                <p>
                  Already have an account?{" "}
                  <Link to="/signin" className="text-blue">
                    Sign in
                  </Link>
                </p>
              </div>
              {/* Show error message if there is one */}
              {actionData?.error ? (
                <div className="text-red-600">
                  <p>{actionData?.error}</p>
                </div>
              ) : null}
            </Form>

            {/* Social provider forms */}
            <div className="flex items-center justify-center">
              <span className="font-semibold">Or sign up with</span>
            </div>
            <Form method="post" action="/auth/linkedin">
              <button
                className="w-full p-3 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                type="submit"
              >
                <span>Sign up with LinkedIn</span>
              </button>
            </Form>
            <Form method="post" action="/auth/google">
              <button
                className="w-full p-3 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                type="submit"
              >
                <span>Sign up with Google</span>
              </button>
            </Form>
          </div>
        </div>
      )}

      {/* Recruiter form */}
      {selectedRole === "recruiter" && (
        <div className=" w-11/12 mx-auto max-w-md">
          <h2 className="text-lg font-semibold mb-2 text-center">
            Join as a Recruiter
          </h2>
          <p className="mb-4 font-light text-sm text-center ">
            Find the best candidates for your job openings
          </p>
          <div className="flex flex-col space-y-4">
            <Form method="post" className="flex flex-col space-y-4">
              <input type="hidden" name="role" value={selectedRole} />
              <label htmlFor="companyName">
                Company Name
                <Input
                  type="text"
                  name="companyName"
                  placeholder="Type your company name here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="city">
                City
                <Input
                  type="text"
                  name="city"
                  placeholder="Type your city name here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="street">
                Street Name
                <Input
                  type="text"
                  name="street"
                  placeholder="Type your street name here..."
                  className="w-full"
                />
              </label>

              <label htmlFor="postalCode">
                Postal Code
                <Input
                  type="text"
                  name="postalCode"
                  placeholder="Type your postal code here..."
                  className="w-full"
                />
              </label>

              <label htmlFor="firstName">
                First Name
                <Input
                  type="text"
                  name="firstName"
                  placeholder="Type your first name here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="lastName">
                Last Name
                <Input
                  type="text"
                  name="lastName"
                  placeholder="Type your last name here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="email">
                Email
                <Input
                  type="email"
                  name="email"
                  placeholder="Type your email here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="password">
                Password
                <Input
                  type="password"
                  name="password"
                  placeholder="Type your password here..."
                  className="w-full"
                />
              </label>
              <label htmlFor="confirmPassword">
                Confirm Password
                <Input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password here..."
                  className="w-full"
                />
              </label>

              <div className="flex items-center justify-between">
                <Button type="submit" className="self-start">
                  Sign up
                </Button>
                <p>
                  Already have an account?{" "}
                  <Link to="/signin" className="text-blue">
                    Sign in
                  </Link>
                </p>
              </div>
              {/* Show error message if there is one */}
              {actionData?.error ? (
                <div className="text-red-600">
                  <p>{actionData?.error}</p>
                </div>
              ) : null}
            </Form>
          </div>
        </div>
      )}
    </div>
  );
}

// Handle form submission
export async function action({ request }: Route.ActionArgs) {
  try {
    const formData = await request.formData();
    const userData = Object.fromEntries(formData);
    const role = userData.role;

    // Check for common errors for both roles
    if (
      !userData.email ||
      !userData.password ||
      !userData.firstName ||
      !userData.lastName ||
      !userData.confirmPassword
    ) {
      throw new Error("Please fill out all fields");
    }

    // Password validation
    if (userData.password !== userData.confirmPassword) {
      throw new Error("Passwords do not match");
    }

    // Recruiter specific errors
    if (role === "recruiter") {
      if (
        !userData.companyName ||
        !userData.city ||
        !userData.street ||
        !userData.postalCode
      ) {
        throw new Error("Please fill out all fields");
      }
    }

    // check if user already exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new Error("User already exists");
    }

    // Create the user
    const newUser = await User.create({
      email: userData.email,
      password: userData.password,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: userData.role,
      emailVerified: false,
    });

    // Create the candidate or recruiter document
    if (userData.role === "candidate") {
      await Candidate.create({
        userId: newUser._id,
      });
    } else if (userData.role === "recruiter") {
      await Recruiter.create({
        userId: newUser._id,
        fullTime: {
          searching: false,
        },
        partTime: {
          searching: false,
        },
        internship: {
          searching: false,
        },
        companyName: userData.companyName,
        address: {
          city: userData.city,
          street: userData.street,
          postalCode: userData.postalCode,
        },
      });
    }

    // Redirect to sign in page
    return redirect("/signin");
  } catch (error) {
    // return other errors
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
