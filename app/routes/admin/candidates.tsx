import { useLoaderData } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useState, useEffect } from "react";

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
import { SkeletonRow } from "~/components/SkeletonRow";
import { MoreHorizontal } from "lucide-react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { users } from "~/dummydata/adminData";

// Loader function to fetch data
export async function loader() {
  return users;
}

// User type definition
type User = {
  email: string;
  firstname: string;
  lastname: string;
  education: string;
};

// Main Admin Component
export default function Admin() {
  const loaderData = useLoaderData<User[]>(); // Use loader data directly
  const [nameFilter, setNameFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Loading state

  // Simulate loading for demonstration purposes
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 2000); // Simulate 2 seconds of loading
    return () => clearTimeout(timer);
  }, []);

  // Column definitions
  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "firstname",
      header: "First Name",
      cell: ({ row }) => (
        <div className="text-left">{row.getValue("firstname")}</div>
      ),
      size: 150,
    },
    {
      accessorKey: "lastname",
      header: "Last Name",
      cell: ({ row }) => (
        <div className="text-left">{row.getValue("lastname")}</div>
      ),
      size: 150,
    },
    {
      accessorKey: "education",
      header: "Education",
      cell: ({ row }) => (
        <div className="text-left">{row.getValue("education")}</div>
      ),
      size: 200,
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
                  navigator.clipboard.writeText(email);
                  alert("Email copied to clipboard!");
                }}
              >
                Copy Email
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
    state: {
      globalFilter: nameFilter,
    },
    onGlobalFilterChange: setNameFilter,
    globalFilterFn: (row, columnId, filterValue) => {
      const value = row.getValue(columnId) as string;
      return value.toLowerCase().includes(filterValue.toLowerCase());
    },
  });

  return (
    <div className="w-full">
      <h1 className="text-3xl font-bold mb-4">Candidates</h1>

      {/* Add filter input */}
      <div className="mb-4">
        <Input
          placeholder="Filter by first name or last name..."
          value={nameFilter}
          onChange={(e) => setNameFilter(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>First name</TableHead>
              <TableHead>Last name</TableHead>
              <TableHead>Education</TableHead>
              <TableHead>Email</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              // Render skeleton rows when loading
              Array.from({ length: 5 }).map((_, index) => (
                <SkeletonRow key={index} columns={columns.length} />
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
        <span className="flex items-center gap-1 px-4">
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount()}
        </span>
      </div>
    </div>
  );
}
