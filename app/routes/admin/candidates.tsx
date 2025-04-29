import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useFetcher } from "react-router";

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
import type { EducationType } from "~/db/models/Education";
import User, { type UserType } from "~/db/models/User";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Checkbox } from "~/components/ui/checkbox";
import Candidate from "~/db/models/Candidate";
import DeleteUserForm from "~/components/DeleteUserForm";
import { objectIdToString } from "~/lib/objectId";
import type { Route } from "./+types/candidates";
import type { MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";
import { Switch } from "~/components/ui/switch";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../components/ui/pagination";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Candidates" },
    { name: "description", content: "Candidates Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  const candidates = await Candidate.find()
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ userId: any }>("userId")
    .lean();
  return candidates;
}

// Main Admin Component
export default function Admin({ loaderData }: Route.ComponentProps) {
  const candidates = loaderData;
  const [nameFilter, setNameFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const visibilityFetcher = useFetcher();
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10; // Limit to 10 items per page

  // Simulate loading for demonstration purposes
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 2000); // Simulate 2 seconds of loading
    return () => clearTimeout(timer);
  }, []);

  // Column definitions
  const columns: ColumnDef<typeof User>[] = [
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
              <DropdownMenuItem
                onClick={() => {
                  navigator.clipboard.writeText(email);
                  alert("Email copied to clipboard!");
                }}
              >
                View user
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-red-500"
                onClick={() => {
                  navigator.clipboard.writeText(email);
                  alert("Email copied to clipboard!");
                }}
              >
                Delete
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
      pagination: {
        pageIndex: currentPage,
        pageSize: pageSize,
      },
    },
    onGlobalFilterChange: setNameFilter,
    globalFilterFn: (row, columnId, filterValue) => {
      const value = row.getValue(columnId) as string;
      return value.toLowerCase().includes(filterValue.toLowerCase());
    },
    onPaginationChange: (updater) => {
      if (typeof updater === "function") {
        const newPaginationState = updater({
          pageIndex: currentPage,
          pageSize,
        });
        setCurrentPage(newPaginationState.pageIndex);
      }
    },
  });

  const [emailsCopied, setEmailsCopied] = useState<boolean>(false);
  const [checkboxesCopied, setCheckboxesCopied] = useState<boolean>(false);
  const [checkedEmails, setCheckedEmails] = useState<string[]>([]);

  // Function to gather all candidate emails and copy them to the clipboard
  const gatherAllEmails = () => {
    const emails = candidates
      .map((candidate: any) => candidate.userId?.email)
      .filter((email: string | undefined) => email !== undefined);
    navigator.clipboard
      .writeText(emails.join(", "))
      .then(() => {
        setEmailsCopied(true);
        setTimeout(() => setEmailsCopied(false), 2500);
      })
      .catch((err) => console.error("Could not copy emails: ", err));
  };

  // Function to gather checked candidate emails and copy them to the clipboard
  const gatherCheckedBoxes = () => {
    navigator.clipboard
      .writeText(checkedEmails.join(", "))
      .then(() => {
        setCheckboxesCopied(true);
        setTimeout(() => setCheckboxesCopied(false), 2500);
      })
      .catch((err) => console.error("Could not copy checked emails: ", err));
  };

  // Toggle a candidate email in the checkedEmails array based on whether it's checked or not
  const handleCheck = (email: string, checked: boolean) => {
    if (checked) {
      if (!checkedEmails.includes(email)) {
        setCheckedEmails([...checkedEmails, email]);
      }
    } else {
      setCheckedEmails(checkedEmails.filter((e) => e !== email));
    }
  };

  // Get the filtered candidates for the current page
  const filteredCandidates = table.getFilteredRowModel().rows;
  const pageCount = Math.ceil(filteredCandidates.length / pageSize);
  // Get the current page's candidates
  const paginatedCandidates = table.getRowModel().rows;
  const candidatesToDisplay = paginatedCandidates.map((row) => row.original);

  return (
    <div className="h-full w-full p-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Candidate</h1>
      <div className="flex gap-2">
        <Button onClick={gatherCheckedBoxes}>
          {checkboxesCopied
            ? "Checkbox emails Copied!"
            : "Gather Checked Emails"}
        </Button>
        <Button onClick={gatherAllEmails}>
          {emailsCopied ? "Emails Copied!" : "Gather All Emails"}
        </Button>
      </div>
      <div className="w-full">
        {/* Add filter input */}
        <div className="mt-4 mb-4">
          <Input
            placeholder="Filter by first name or last name..."
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="my-4 flex justify-between gap-4">
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Educations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All educations</SelectItem>
              <SelectItem value="mmd">Multimediedesigner</SelectItem>
              <SelectItem value="dicon">Digital Concept Development</SelectItem>
              <SelectItem value="web">Web Development</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Users" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="private">Private</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Jobtypes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="partime">Part Time</SelectItem>
              <SelectItem value="fulltime">Full time</SelectItem>
              <SelectItem value="intern">Internship</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-left">Select</TableHead>
              <TableHead className="pl-1">Name</TableHead>
              <TableHead>Education</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Visible</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {candidatesToDisplay.map((candidate: any) => (
              <TableRow key={candidate._id}>
                <TableCell>
                  <Checkbox
                    checked={checkedEmails.includes(candidate.userId?.email)}
                    onCheckedChange={(checked) =>
                      handleCheck(candidate.userId?.email, Boolean(checked))
                    }
                  />
                </TableCell>
                <TableCell className="p-4 pl-1 font-medium">
                  {candidate.userId?.firstName} {candidate.userId?.lastName}
                </TableCell>
                <TableCell>
                  {candidate.educationId
                    ? candidate.educationId.title ||
                      candidate.educationId.toString()
                    : "N/A"}
                </TableCell>
                <TableCell>{candidate.userId?.email}</TableCell>
                <TableCell>
                  <Switch
                    checked={candidate.visible}
                    onCheckedChange={(checked) => {
                      visibilityFetcher.submit(
                        { visible: checked },
                        {
                          method: "post",
                          action: `/admin/candidates/toggle-visibility/${objectIdToString(
                            candidate._id,
                          )}`,
                        },
                      );
                    }}
                  />
                </TableCell>
                <TableCell>
                  <DeleteUserForm
                    userId={objectIdToString(candidate.userId?._id)}
                    prev={`${candidate.userId?.firstName} ${candidate.userId?.lastName}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setCurrentPage((page) => Math.max(0, page - 1))}
                className={
                  currentPage === 0 ? "pointer-events-none opacity-50" : ""
                }
              />
            </PaginationItem>

            {/* Generate page links based on the number of pages */}
            {Array.from({ length: Math.min(pageCount, 5) }).map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  onClick={() => setCurrentPage(i)}
                  isActive={currentPage === i}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}

            {pageCount > 5 && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}

            <PaginationItem>
              <PaginationNext
                onClick={() =>
                  setCurrentPage((page) => Math.min(pageCount - 1, page + 1))
                }
                className={
                  currentPage >= pageCount - 1
                    ? "pointer-events-none opacity-50"
                    : ""
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>

        {/* Showing pagination info */}
        <div className="mt-2 text-sm text-center">
          Showing{" "}
          {Math.min(
            (currentPage + 1) * pageSize,
            filteredCandidates.length,
          )}{" "}
          out of {filteredCandidates.length} candidates
        </div>
      </div>
    </div>
  );
}
