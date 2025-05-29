import { Form, useFetcher, useSubmit, type MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";
import type { Route } from "./+types/recruiters.tsx";
import Recruiter from "~/db/models/Recruiter";
import DeleteUserForm from "~/components/admin/DeleteUserForm";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Switch } from "~/components/ui/switch";
import { Checkbox } from "~/components/ui/checkbox.js";
import { objectIdToString } from "~/lib/objectId.js";
import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button.js";
import { Input } from "~/components/ui/input.js";
import { Search } from "lucide-react";
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectContent,
  SelectValue,
} from "~/components/ui/select.js";
import { CustomPagination } from "~/components/Pagination";
import Heading1 from "~/components/typography/Heading1.js";
import Paragraph from "~/components/typography/Paragraph.js";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Recruiters" },
    { name: "description", content: "Recruiters Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  const visible = url.searchParams.get("visible");
  const blocked = url.searchParams.get("blocked");

  let dbQuery = {};

  if (q) {
    dbQuery = {
      $or: [
        { "userId.firstName": { $regex: q, $options: "i" } },
        { "userId.lastName": { $regex: q, $options: "i" } },
        { "userId.email": { $regex: q, $options: "i" } },
        { companyName: { $regex: q, $options: "i" } },
        {
          $expr: {
            $regexMatch: {
              input: {
                $concat: ["$userId.firstName", " ", "$userId.lastName"],
              },
              regex: q,
              options: "i",
            },
          },
        },
      ],
    };
  }

  if (visible) {
    if (visible === "true") {
      dbQuery = { ...dbQuery, visible: true };
    } else if (visible === "false") {
      dbQuery = { ...dbQuery, visible: false };
    }
  }

  if (blocked) {
    if (blocked === "true") {
      dbQuery = { ...dbQuery, blocked: true };
    } else if (blocked === "false") {
      dbQuery = { ...dbQuery, blocked: false };
    }
  }

  const recruiters = await Recruiter.aggregate([
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "userId",
      },
    },
    {
      $unwind: "$userId",
    },
    {
      $match: dbQuery,
    },
    {
      $sort: { companyName: 1 },
    },
  ]);

  return { recruiters, q, visible, blocked };
}

export default function AdminRecruitersDashboard({
  loaderData,
}: Route.ComponentProps) {
  const { recruiters, q, visible } = loaderData;
  const switchFetcher = useFetcher();
  const [emailsCopied, setEmailsCopied] = useState<boolean>(false);
  const [checkboxesCopied, setCheckboxesCopied] = useState<boolean>(false);
  const [checkedEmails, setCheckedEmails] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState(q || "");
  const [visibleFilter, setVisibleFilter] = useState(visible || "all");
  const [blockedFilter, setBlockedFilter] = useState("all");

  // Add pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10; // Items per page

  // Calculate pagination variables
  const pageCount = Math.ceil(recruiters.length / pageSize);
  const recruitersToDisplay = recruiters.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );

  const submit = useSubmit();

  const handleCheck = (email: string, checked: boolean) => {
    if (checked) {
      if (!checkedEmails.includes(email)) {
        setCheckedEmails([...checkedEmails, email]);
      }
    } else {
      setCheckedEmails(checkedEmails.filter((e) => e !== email));
    }
  };

  // Function to gather all recruiter emails and copy them to the clipboard
  const gatherAllEmails = () => {
    const emails = recruiters
      .map((recruiter) => recruiter.userId.email)
      .filter((email: string | undefined) => email !== undefined);
    navigator.clipboard
      .writeText(emails.join(", "))
      .then(() => {
        setEmailsCopied(true);
        setTimeout(() => setEmailsCopied(false), 2500);
      })
      .catch((err) => console.error("Could not copy emails: ", err));
  };

  // Function to gather checked recruiter emails and copy them to the clipboard
  const gatherCheckedBoxes = () => {
    navigator.clipboard
      .writeText(checkedEmails.join(", "))
      .then(() => {
        setCheckboxesCopied(true);
        setTimeout(() => setCheckboxesCopied(false), 2500);
      })
      .catch((err) => console.error("Could not copy checked emails: ", err));
  };

  // VISIBILITY & BLOCKED TOGGLE HANDLER
  const handleVisibility = (value: string) => {
    setVisibleFilter(value);
    updateFilters("visible", value);
  };

  const handleBlocked = (value: string) => {
    setBlockedFilter(value);
    updateFilters("blocked", value);
  };

  const updateFilters = (paramName: string, value: string) => {
    const formData = new FormData();

    // Add all current filters
    if (q) formData.append("q", q);
    if (visibleFilter !== "all" && paramName !== "visible")
      formData.append("visible", visibleFilter);
    if (blockedFilter !== "all" && paramName !== "blocked")
      formData.append("blocked", blockedFilter);

    // Add or update the changed filter
    if (value !== "all") formData.append(paramName, value);

    // Reset pagination when filters change
    setCurrentPage(0);

    submit(formData, { replace: true });
  };

  // Reset filters to default values
  const resetFilters = () => {
    // Update local state
    setVisibleFilter("all");
    setBlockedFilter("all");
    setSearchQuery("");

    setCurrentPage(0);

    const formData = new FormData();
    submit(formData, { replace: true });
  };

  // SEARCH FUNCTIONALITY

  // Combined useEffect to handle search bar value update and pagination reset
  useEffect(() => {
    // Update search bar value when URL query parameter changes
    const searchBar = document.getElementById("q");
    if (searchBar instanceof HTMLInputElement) {
      searchBar.value = q || "";
    }

    // Reset current page when filter criteria change
    setCurrentPage(0);
  }, [visibleFilter, q, blockedFilter]);

  // Function to handle the text search form submission
  const handleTextSearch = (event: React.FormEvent<HTMLFormElement>) => {
    const isFirstSearch = q === null; // Check if this is the first search
    const formData = new FormData(event.currentTarget);

    // Keep visible toggle value when searching
    if (visibleFilter !== "all") {
      formData.append("visible", visibleFilter);
    }
    if (blockedFilter !== "all") formData.append("blocked", blockedFilter);

    // Submit the form data, replacing search history if this is not the first search
    submit(formData, {
      replace: !isFirstSearch,
    });
  };

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 space-y-4">
        <Heading1>Recruiters</Heading1>
        <div className="flex justify-between">
          <div className="flex gap-2">
            <Button onClick={gatherCheckedBoxes}>
              {checkboxesCopied
                ? "Checkbox emails copied!"
                : "Gather checked emails"}
            </Button>
            <Button onClick={gatherAllEmails}>
              {emailsCopied ? "Emails copied!" : "Gather all emails"}
            </Button>
          </div>
          <Button variant="outline" onClick={resetFilters}>
            Reset filters
          </Button>
        </div>
        <div className="">
          <Form onChange={handleTextSearch} className="w-full">
            <div className="flex items-center justify-between gap-10">
              <div className="w-full">
                <label htmlFor="q" className="mb-1 text-sm">
                  Search
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    name="q"
                    id="q"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, company name or email"
                    className="w-full"
                  />
                  <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2">
                    <Search size={20} className="text-gray-500" />
                  </div>
                </div>
              </div>
              <div className="my-4 flex justify-between gap-4">
                <div className="">
                  <Paragraph className="mb-1">Visible status</Paragraph>
                  <Select
                    onValueChange={handleVisibility}
                    value={visibleFilter}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="true">Visible</SelectItem>
                      <SelectItem value="false">Not visible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="my-4 flex justify-between gap-4">
                <div className="">
                  <Paragraph className="mb-1">Blocked status</Paragraph>
                  <Select onValueChange={handleBlocked} value={blockedFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="true">Blocked</SelectItem>
                      <SelectItem value="false">Not blocked</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </Form>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Select</TableHead>
            <TableHead className="pl-1">Company name</TableHead>
            <TableHead>Contact person</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Visible</TableHead>
            <TableHead>Blocked</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        {recruitersToDisplay.map((recruiter) => (
          <TableBody key={objectIdToString(recruiter._id)}>
            <TableRow>
              <TableCell className="w-[50px]">
                <Checkbox
                  checked={checkedEmails.includes(recruiter.userId.email)}
                  onCheckedChange={(checked) =>
                    handleCheck(recruiter.userId.email, Boolean(checked))
                  }
                />
              </TableCell>
              <TableCell className="pl-1">{recruiter.companyName}</TableCell>
              <TableCell>
                {`${recruiter.userId.firstName} ${recruiter.userId.lastName}`}
              </TableCell>
              <TableCell>{recruiter.userId.email}</TableCell>
              <TableCell>
                <Switch
                  className="cursor-pointer"
                  checked={recruiter.visible}
                  onCheckedChange={(checked) => {
                    switchFetcher.submit(
                      { visible: checked },
                      {
                        method: "post",
                        action: `/admin/toggle-visibility/${objectIdToString(
                          recruiter._id,
                        )}`,
                      },
                    );
                  }}
                />
              </TableCell>
              <TableCell>
                <Switch
                  className="cursor-pointer"
                  checked={recruiter.blocked}
                  variant="destructive"
                  onCheckedChange={(checked) => {
                    switchFetcher.submit(
                      { blocked: checked },
                      {
                        method: "post",
                        action: `/admin/toggle-blocked/${objectIdToString(
                          recruiter._id,
                        )}`,
                      },
                    );
                  }}
                />
              </TableCell>
              <TableCell>
                <DeleteUserForm
                  userId={objectIdToString(recruiter.userId._id)}
                  prev={`${recruiter.userId.firstName} ${recruiter.userId.lastName}`}
                />
              </TableCell>
            </TableRow>
          </TableBody>
        ))}
      </Table>

      {/* Add pagination component */}
      {recruiters.length > pageSize && (
        <CustomPagination
          currentPage={currentPage}
          pageCount={pageCount}
          totalItems={recruiters.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}
