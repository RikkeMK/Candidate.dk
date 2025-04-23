import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  type ColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import User, { type UserType } from "~/db/models/User";
import { objectIdToString } from "~/lib/objectId";
import type { Route } from "./+types/admins";
import type { ActionFunctionArgs, MetaArgs } from "react-router";
import { Form } from "react-router";
import AdminCreationDialog from "~/components/AdminCreationDialog";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admins" },
    { name: "description", content: "Admins Dashboard Page" },
  ];
}

export async function loader() {
  // Find users with admin role
  const adminUsers = await User.find({ role: "admin" }).lean();
  return adminUsers;
}

// Main Admin Component
export default function AdminDashboard({ loaderData }: Route.ComponentProps) {
  const admins = loaderData;

  // Column definitions
  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "firstName",
      header: "First Name",
      cell: ({ row }) => (
        <div className="text-left">{row.getValue("firstName")}</div>
      ),
      size: 150,
    },
    {
      accessorKey: "lastName",
      header: "Last Name",
      cell: ({ row }) => (
        <div className="text-left">{row.getValue("lastName")}</div>
      ),
      size: 150,
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-left">{row.getValue("email")}</div>
      ),
      size: 250,
    },
    {
      accessorKey: "permissions",
      header: "Permissions",
      cell: ({ row }) => (
        <div className="text-left">{row.getValue("permissions")}</div>
      ),
      size: 200,
    },
    {
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const email = row.getValue("email") as string;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                onClick={() => {
                  // View admin details
                  alert("View admin details");
                }}
              >
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  // Edit admin permissions
                  alert("Edit permissions");
                }}
              >
                Edit Permissions
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-red-500"
                onClick={() => {
                  // Delete admin
                  alert("Delete admin");
                }}
              >
                Remove Admin
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      size: 150,
    },
  ];

  const table = useReactTable({
    data: loaderData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="h-full w-full p-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Admins</h1>

      <div className="w-full">
        {/* Replace the Add New Admin button with the Dialog component */}
        <div className="my-4 flex justify-end">
          <AdminCreationDialog />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-1">Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Actions</TableHead>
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
                  <TableCell className="p-4 pl-1 font-medium">
                    {admin.firstName} {admin.lastName}
                  </TableCell>
                  <TableCell>{admin.email}</TableCell>
                  <TableCell>
                    {admin.createdAt
                      ? new Date(admin.createdAt).toLocaleDateString()
                      : "Unknown"}
                  </TableCell>
                  <TableCell>
                    <Form method="post">
                      <input
                        type="hidden"
                        name="userId"
                        value={objectIdToString(admin._id)}
                      />
                      <input type="hidden" name="intent" value="remove-admin" />
                      <Button
                        variant="ghost"
                        size="sm"
                        type="submit"
                        className="text-red-500 hover:bg-red-100 hover:text-red-700"
                        onClick={(e) => {
                          if (
                            !confirm(
                              `Are you sure you want to remove admin role from ${admin.firstName}?`,
                            )
                          ) {
                            e.preventDefault();
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </Form>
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

  // Handle admin deletion
  if (intent === "remove-admin") {
    const userId = formData.get("userId");

    // Validate the data
    if (!userId) {
      return { error: "User ID is required" };
    }

    try {
      // Find the user and update their role
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: { role: "user" } }, // Change role from admin to user
        { new: true }, // Return the updated document
      );

      if (!updatedUser) {
        return { error: "User not found" };
      }

      // Return success response
      return {
        success: true,
        message: `Admin role removed from ${updatedUser.firstName} ${updatedUser.lastName}`,
      };
    } catch (error) {
      console.error("Error removing admin role:", error);
      return {
        error: "Failed to remove admin role",
        details: error instanceof Error ? error.message : String(error),
      };
    }
  }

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
        return { error: "All fields are required" };
      }

      // Validate password match
      if (password !== confirmPassword) {
        return { error: "Passwords do not match" };
      }

      // Check if user with this email already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return { error: "A user with this email already exists" };
      }

      // Create new admin user
      const newAdmin = await User.create({
        email,
        password, // Note: In a real app, you'd hash this password
        firstName,
        lastName,
        role: "admin",
        emailVerified: true, // Admin accounts are pre-verified
      });

      return {
        success: true,
        message: `New admin ${firstName} ${lastName} created successfully`,
      };
    } catch (error) {
      console.error("Error creating admin:", error);
      return {
        error: "Failed to create admin",
        details: error instanceof Error ? error.message : String(error),
      };
    }
  }

  // If intent is not recognized
  return { error: "Invalid action" };
}
