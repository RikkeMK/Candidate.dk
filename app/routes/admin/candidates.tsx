import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Form, useFetcher, useSubmit } from "react-router";
import { Search } from "lucide-react";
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
import { Checkbox } from "~/components/ui/checkbox";
import Candidate from "~/db/models/Candidate";
import DeleteUserForm from "~/components/admin/DeleteUserForm";
import { objectIdToString } from "~/lib/objectId";
import type { Route } from "./+types/candidates";
import type { MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";
import { Switch } from "~/components/ui/switch";
import { CustomPagination } from "~/components/Pagination";
import Paragraph from "~/components/typography/Paragraph";
import Heading1 from "~/components/typography/Heading1";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Candidates" },
    { name: "description", content: "Candidates dashboard page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  const visible = url.searchParams.get("visible");
  const education = url.searchParams.get("education");
  const blocked = url.searchParams.get("blocked");

  let dbQuery = {};

  if (q) {
    dbQuery = {
      $or: [
        { "userId.firstName": { $regex: q, $options: "i" } },
        { "userId.lastName": { $regex: q, $options: "i" } },
        { "userId.email": { $regex: q, $options: "i" } },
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

  if (education && education !== "all") {
    dbQuery = { ...dbQuery, "educationId.title": education };
  }

  const candidates = await Candidate.aggregate([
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
      $lookup: {
        from: "educations",
        localField: "educationId",
        foreignField: "_id",
        as: "educationId",
      },
    },
    {
      $unwind: {
        path: "$educationId",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $match: dbQuery,
    },
    {
      $sort: { "userId.firstName": 1 },
    },
  ]);

  return { candidates, q, visible, education, blocked };
}

// Main Admin Component
export default function AdminCandidatesDashboard({
  loaderData,
}: Route.ComponentProps) {
  const { candidates, q, visible, education, blocked } = loaderData;
  const switchFetcher = useFetcher();
  const submit = useSubmit();

  // State variables for search and filter
  const [searchQuery, setSearchQuery] = useState(q || "");
  const [visibleFilter, setVisibleFilter] = useState(visible || "all");
  const [educationFilter, setEducationFilter] = useState(education || "all");
  const [blockedFilter, setBlockedFilter] = useState(blocked || "all");

  // State variables for copy actions
  const [emailsCopied, setEmailsCopied] = useState<boolean>(false);
  const [checkboxesCopied, setCheckboxesCopied] = useState<boolean>(false);
  const [checkedEmails, setCheckedEmails] = useState<string[]>([]);

  // Add pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10; // Items per page

  // Calculate pagination variables
  const pageCount = Math.ceil(candidates.length / pageSize);
  const candidatesToDisplay = candidates.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );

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

  // Filter handlers
  const handleVisibility = (value: string) => {
    setVisibleFilter(value);
    updateFilters("visible", value);
  };

  const handleBlocked = (value: string) => {
    setBlockedFilter(value);
    updateFilters("blocked", value);
  };

  const handleEducation = (value: string) => {
    setEducationFilter(value);
    updateFilters("education", value);
  };

  // Update filters and submit form
  const updateFilters = (paramName: string, value: string) => {
    const formData = new FormData();

    // Add all current filters
    if (q) formData.append("q", q);
    if (visibleFilter !== "all" && paramName !== "visible")
      formData.append("visible", visibleFilter);
    if (educationFilter !== "all" && paramName !== "education")
      formData.append("education", educationFilter);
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
    setEducationFilter("all");
    setBlockedFilter("all");
    setSearchQuery("");

    setCurrentPage(0);

    const formData = new FormData();
    submit(formData, { replace: true });
  };

  // Handle text search form submission
  const handleTextSearch = (event: React.FormEvent<HTMLFormElement>) => {
    const isFirstSearch = q === null;
    const formData = new FormData(event.currentTarget);

    // Keep all filter values when searching
    if (visibleFilter !== "all") formData.append("visible", visibleFilter);
    if (educationFilter !== "all")
      formData.append("education", educationFilter);
    if (blockedFilter !== "all") formData.append("blocked", blockedFilter);

    // Reset pagination when search changes
    setCurrentPage(0);

    submit(formData, {
      replace: !isFirstSearch,
    });
  };

  // Update search bar and reset pagination when URL params change
  useEffect(() => {
    const searchBar = document.getElementById("q");
    if (searchBar instanceof HTMLInputElement) {
      searchBar.value = q || "";
    }

    // Reset current page when filter criteria change
    setCurrentPage(0);
  }, [visibleFilter, educationFilter, blockedFilter, q]);

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 space-y-4">
        <Heading1>Candidates</Heading1>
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
                    placeholder="Search by name or email"
                    className="w-full"
                  />
                  <div className="absolute inset-y-0 right-3 flex items-center">
                    <Search size={20} className="text-gray-500" />
                  </div>
                </div>
              </div>
              <div className="my-4 flex justify-between gap-4">
                <div className="">
                  <Paragraph className="mb-1">Education</Paragraph>
                  <Select
                    onValueChange={handleEducation}
                    value={educationFilter}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="All Educations" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All educations</SelectItem>
                      <SelectItem value="Multimedia Design">
                        Multimedia Design
                      </SelectItem>
                      <SelectItem value="Digital Concept Development">
                        Digital Concept Development
                      </SelectItem>
                      <SelectItem value="Web Development">
                        Web Development
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="">
                  <Paragraph className="mb-1">Visible status</Paragraph>
                  <Select
                    onValueChange={handleVisibility}
                    value={visibleFilter}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="All Candidates" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All candidates</SelectItem>
                      <SelectItem value="true">Visible</SelectItem>
                      <SelectItem value="false">Not visible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="">
                  <Paragraph className="mb-1">Blocked status</Paragraph>
                  <Select onValueChange={handleBlocked} value={blockedFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="All Candidates" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All candidates</SelectItem>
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
      <div className="w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-left">Select</TableHead>
              <TableHead className="pl-1">Name</TableHead>
              <TableHead>Education</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Visible</TableHead>
              <TableHead>Blocked</TableHead>
              <TableHead className="text-center">Actions</TableHead>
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
                    className="cursor-pointer"
                    checked={candidate.visible}
                    onCheckedChange={(checked) => {
                      switchFetcher.submit(
                        { visible: checked },
                        {
                          method: "post",
                          action: `/admin/toggle-visibility/${objectIdToString(
                            candidate._id,
                          )}`,
                        },
                      );
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Switch
                    className="cursor-pointer"
                    checked={candidate.blocked}
                    variant="destructive"
                    onCheckedChange={(checked) => {
                      switchFetcher.submit(
                        { blocked: checked },
                        {
                          method: "post",
                          action: `/admin/toggle-blocked/${objectIdToString(
                            candidate._id,
                          )}`,
                        },
                      );
                    }}
                  />
                </TableCell>
                <TableCell className="text-center">
                  <DeleteUserForm
                    userId={objectIdToString(candidate.userId?._id)}
                    prev={`${candidate.userId?.firstName} ${candidate.userId?.lastName}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Add pagination component */}
        {candidates.length > pageSize && (
          <CustomPagination
            currentPage={currentPage}
            pageCount={pageCount}
            totalItems={candidates.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}
