import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import User, { type UserType } from "~/db/models/User";
import { objectIdToString } from "~/lib/objectId";
import type { Route } from "./+types/admins";
import type { ActionFunctionArgs, MetaArgs } from "react-router";
import { verifyAdmin } from "~/services/auth.server";
import AdminCreationDialog from "~/components/AdminCreationDialog";
import DeleteUserForm from "~/components/DeleteUserForm";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admins" },
    { name: "description", content: "Admins Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await verifyAdmin(request);
  const adminUsers = await User.find({ role: "admin" }).lean();
  return adminUsers;
}

// Main Admin Component
export default function Admins({ loaderData }: Route.ComponentProps) {
  const admins = loaderData;

  return (
    <div className="h-full w-full p-6">
      <div className="w-full">
        <div className="mb-4 flex flex-row place-content-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Admins</h1>
          <AdminCreationDialog />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-2">Name</TableHead>
              <TableHead className="pl-4">Email</TableHead>
              <TableHead className="pl-4">Created At</TableHead>
              <TableHead className="pl-2">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {admins.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center">
                  No admins found.
                </TableCell>
              </TableRow>
            ) : (
              admins.map((admin) => (
                <TableRow key={objectIdToString(admin._id)}>
                  <TableCell className="p-4 pl-4 font-medium">
                    {admin.firstName} {admin.lastName}
                  </TableCell>
                  <TableCell>{admin.email}</TableCell>
                  <TableCell>
                    {admin.createdAt
                      ? new Date(admin.createdAt).toLocaleDateString()
                      : "Unknown"}
                  </TableCell>
                  <TableCell>
                    <DeleteUserForm
                      userId={objectIdToString(admin._id)}
                      prev={`${admin.firstName} ${admin.lastName}`}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export async function action({ request }: ActionFunctionArgs) {
  // Get the form data from the request
  const formData = await request.formData();
  const intent = formData.get("intent");

  // Handle admin creation
  if (intent === "create-admin") {
    try {
      const email = formData.get("email") as string;
      const password = formData.get("password") as string;
      const confirmPassword = formData.get("confirmPassword") as string;
      const firstName = formData.get("firstName") as string;
      const lastName = formData.get("lastName") as string;

      // Validate required fields
      if (!email || !password || !firstName || !lastName) {
        return { error: "All fields are required", intent: "create-admin" };
      }

      // Validate password match
      if (password !== confirmPassword) {
        return { error: "Passwords do not match", intent: "create-admin" };
      }

      // Check if user with this email already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return {
          error: "A user with this email already exists",
          intent: "create-admin",
        };
      }

      // Create new admin user
      await User.create({
        email,
        password, // Note: In a real app, you'd hash this password
        firstName,
        lastName,
        role: "admin",
        emailVerified: true, // Admin accounts are pre-verified
      });

      return {
        success: true,
        intent: "create-admin", // Add intent to response
        message: `New admin ${firstName} ${lastName} created successfully`,
      };
    } catch (error) {
      console.error("Error creating admin:", error);
      return {
        error: "Failed to create admin",
        intent: "create-admin",
        details: error instanceof Error ? error.message : String(error),
      };
    }
  }

  // If intent is not recognized
  return { error: "Invalid action" };
}
