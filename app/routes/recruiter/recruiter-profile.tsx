import { useState, useEffect } from "react";
import {
  Form,
  isRouteErrorResponse,
  Link,
  Outlet,
  redirect,
  useFetcher,
  useRouteError,
  useSubmit,
  type FetcherWithComponents,
} from "react-router";
import { EyeOff, Eye, Bookmark } from "lucide-react";
import { MaxWidth } from "~/components/recruiter/MaxWidth";
import { CompanyDetails } from "~/components/recruiter/CompanyDetail";
import { AdditionalDetailsRecruiter } from "~/components/recruiter/AdditionalDetailsRecruiter";
import { Cover } from "~/components/recruiter/Cover";
import { ToggleButton } from "~/components/recruiter/ToggleButton";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { ContactPersonCard } from "~/components/recruiter/ContactPersonCard";
import { getUser } from "~/services/auth.server";
import type { UserType } from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import type { BenefitType } from "~/db/models/Benefit";
import type { Route } from "./+types/recruiter-profile";
import Candidate from "~/db/models/Candidate";
import type { SkillType } from "~/db/models/Skill";
import { Badge } from "~/components/ui/badge";
import { objectIdToString } from "~/lib/objectId";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import mongoose from "mongoose";
import DeleteBookmarkForm from "~/components/DeleteBookmarkForm";
import RecruiterCandidateCard from "~/components/RecruiterCandidateCard";
import { Edit2, Check, X } from "lucide-react";
import { Textarea } from "~/components/ui/textarea";

export async function loader({ params, request }: Route.LoaderArgs) {
  const userId = await requireUser(request);
  const { id } = params;

  const profile = await Recruiter.findOne({ _id: id })
    .populate<{
      benefits: BenefitType[];
    }>("benefits")
    .populate<{ userId: UserType }>("userId")
    .lean();

  if (!profile) {
    throw new Error("Recruiter not found");
  }

  // Check if the logged-in user owns this recruiter profile
  const isOwner =
    userId &&
    profile?.userId &&
    objectIdToString(profile.userId) === userId._id.toString();

  // Redirect to root if the profile is not visible and the user is not the owner
  if (!profile.visible && !isOwner) {
    return redirect("/");
  }

  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  const matchAgentId = url.searchParams.get("matchAgentId");
  const showBookmarked = url.searchParams.get("showBookmarked") === "true";

  const matchAgentSkills = profile.matchAgent.find(
    (agent) => agent._id.toString() === matchAgentId,
  )?.skills;
  const matchAgentSkillIds = matchAgentSkills?.map((id) => id.toString()) ?? [];

  // Fetch bookmarked candidates
  let bookmarkedCandidates = [];
  if (profile.bookmarkedCandidates && profile.bookmarkedCandidates.length > 0) {
    bookmarkedCandidates = await Candidate.find({
      _id: { $in: profile.bookmarkedCandidates },
    })
      .populate("userId")
      .populate("educationId")
      .lean();
  }

  // Fetch candidates based on match agent skills
  const candidates = await Candidate.aggregate([
    {
      $match: {
        skills: {
          $in: matchAgentSkillIds.map((id) => new mongoose.Types.ObjectId(id)),
        },
      },
    },
    {
      $addFields: {
        matchingSkillsCount: {
          $size: {
            $setIntersection: [
              "$skills",
              matchAgentSkillIds.map((id) => new mongoose.Types.ObjectId(id)),
            ],
          },
        },
      },
    },
    {
      $sort: { matchingSkillsCount: -1 },
    },
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "userInfo",
      },
    },
    {
      $unwind: "$userInfo",
    },
    {
      $lookup: {
        from: "skills",
        localField: "skills",
        foreignField: "_id",
        as: "skillInfo",
      },
    },
    {
      $lookup: {
        from: "educations",
        localField: "educationId",
        foreignField: "_id",
        as: "educationInfo",
      },
    },
    {
      $unwind: {
        path: "$educationInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
  ]);

  const matchAgents = profile.matchAgent || [];

  return {
    profile,
    q,
    matchAgentId,
    showBookmarked,
    bookmarkedCandidates: bookmarkedCandidates.map((candidate) => ({
      id: candidate._id.toString(),
      userId: candidate.userId,
      educationId: candidate.educationId,
    })),
    candidates: candidates.map((candidate) => ({
      id: candidate._id.toString(),
      userId: candidate.userInfo,
      skills: candidate.skillInfo,
      educationId: candidate.educationInfo,
      matchingSkillsCount: candidate.matchingSkillsCount,
    })),
    matchAgents: matchAgents.map((agent) => ({
      id: agent._id.toString(),
      ...agent,
    })),
    userId, // This will be `null` if the user is not logged in.
    id,
  };
}

export default function ProfilePage({ loaderData }: Route.ComponentProps) {
  const visibilityFetcher = useFetcher();
  const bookmarkFetcher = useFetcher();
  const {
    profile,
    candidates,
    bookmarkedCandidates,
    matchAgents,
    matchAgentId,
    showBookmarked,
    userId,
    id,
  } = loaderData;
  const [activeTab, setActiveTab] = useState("profile");
  const contacts = profile.contactPersons;
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submit = useSubmit();

  // submit change of match agent for filtering candidates
  const handleSelectChange = (value: string) => {
    const formData = new FormData();
    formData.set("matchAgentId", value);
    submit(formData, { method: "get" });
  };

  // Toggle between showing all candidates or bookmarked candidates
  const toggleBookmarkedView = () => {
    const formData = new FormData();
    if (matchAgentId) {
      formData.set("matchAgentId", matchAgentId);
    }
    formData.set("showBookmarked", (!showBookmarked).toString());
    submit(formData, { method: "get" });
  };

  // Check if the logged-in user owns this recruiter profile
  const isOwner =
    userId &&
    profile?.userId &&
    objectIdToString(profile.userId) === objectIdToString(userId._id);

  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState(profile.description || "");
  const descFetcher = useFetcher();

  const handleVisibilityChange = (enabled: boolean) => {
    visibilityFetcher.submit(
      {
        intent: enabled ? "show" : "hide",
      },
      { method: "POST" },
    );
  };


  // Handle bookmark toggle
  const handleBookmarkToggle = (candidateId: string) => {
    bookmarkFetcher.submit(
      {
        intent: "toggleBookmark",
        candidateId,
      },
      { method: "POST" },
    );
  };

  useEffect(() => {
    if (
      descFetcher.state === "idle" &&
      typeof descFetcher.data?.updatedDescription === "string"
    ) {
      setDescDraft(descFetcher.data.updatedDescription);
      setIsEditingDesc(false);
    }
  }, [descFetcher.state, descFetcher.data]);


  return (
    <>
      <Cover imageUrl={profile.userId.cover || ""} edit={isOwner} />
      <MaxWidth paddingY={true}>
        <main className="relative grid gap-y-6 md:grid-cols-5 md:gap-x-12 lg:grid-cols-4">
          {/* Sidebar */}
          <aside className="col-span-1 flex flex-col gap-6 md:sticky md:top-24 md:col-span-2 lg:col-span-1">
            {(activeTab === "profile" || activeTab === "bookmarks") && (
              <>
                <CompanyDetails
                  firstName={profile.userId.firstName}
                  lastName={profile.userId.lastName}
                  avatar={profile.userId.avatar || ""}
                  jobTitle={profile.jobTitle || ""}
                  phoneNumber={profile.phoneNumber || ""}
                  email={profile.userId.email || ""}
                  companyName={profile.companyName}
                  companyWebsiteLink={profile.companyWebsiteLink || ""}
                  jobPostsLinks={profile.jobPostsLinks}
                  edit={isOwner}
                  companyImage={profile.companyImage || ""}
                  showContactPerson={false}
                  address={profile.address || {}}
                  benefits={profile.benefits || []}
                  key={profile.userId.avatar} // forces re-render
                />

                {errorMessage && (
                  <div
                    className="relative rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700"
                    role="alert"
                  >
                    <span className="block sm:inline">{errorMessage}</span>
                    <span
                      className="absolute top-0 right-0 bottom-0 px-4 py-3"
                      onClick={() => setErrorMessage(null)}
                    >
                      <svg
                        className="h-6 w-6 fill-current text-red-500"
                        role="button"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                      >
                        <title>Close</title>
                        <path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" />
                      </svg>
                    </span>
                  </div>
                )}

                <ContactPersonCard
                  contacts={contacts || []}
                  edit={isOwner}
                  recruiterId={`${id}`}
                  // isLoading={isLoading}
                />
              </>
            )}

            {isOwner && (
              <Card>
                <CardContent className="flex flex-col items-center gap-4 p-6">
                  <div className="text-center dark:text-slate-200">
                    <h3 className="font-bold">Profile Visibility</h3>
                    <p>{profile.visible ? "Visible" : "Hidden"}</p>
                  </div>

                  <visibilityFetcher.Form
                    method="post"
                    className="mb-2 flex flex-row items-center gap-2"
                  >
                    <Button
                      type="submit"
                      name="intent"
                      value="hide"
                      variant="ghost"
                      size="icon"
                      className={
                        profile.visible
                          ? "text-gray-400"
                          : "text-black dark:text-white"
                      }
                    >
                      <EyeOff size={20} />
                    </Button>

                    <ToggleButton
                      enabled={profile.visible}
                      onChange={handleVisibilityChange}
                      value={String(profile.visible)}
                    />

                    <Button
                      type="submit"
                      name="intent"
                      value="show"
                      variant="ghost"
                      size="icon"
                      className={
                        profile.visible
                          ? "text-black dark:text-white"
                          : "text-gray-400"
                      }
                    >
                      <Eye size={20} />
                    </Button>
                  </visibilityFetcher.Form>
                </CardContent>
              </Card>
            )}
          </aside>

          {/* Main Content */}
          <section className="relative col-span-full md:col-span-3">
            <div className="sticky top-24 z-10 bg-white pb-4 dark:bg-gray-900">
              <Tabs
                defaultValue="profile"
                value={activeTab}
                onValueChange={setActiveTab}
                className="mb-8 w-full"
              >
                <div className="mb-4 flex items-center justify-between">
                  {isOwner && (
                    <TabsList>
                      <TabsTrigger value="profile">Your profile</TabsTrigger>

                      <TabsTrigger value="bookmarks">
                        Candidates for you
                      </TabsTrigger>
                    </TabsList>
                  )}
                  {isOwner && (
                    <div className="flex gap-2">
                      <Button variant="outline">
                        <Link to={`/recruiter/${id}/matchagents`}>
                          Match Agents
                        </Link>
                      </Button>
                      <Button asChild>
                        <Link to={`/recruiter/${id}/edit`}>Edit</Link>
                      </Button>
                    </div>
                  )}
                </div>

                <TabsContent value="profile">
                  <AdditionalDetailsRecruiter
                    description={profile.description || ""}
                    edit={isOwner}
                    internDescription={profile.internDescription}
                    jobPostsLink={profile.jobPostsLinks?.[0]}
                    matchAgent={profile.matchAgent}
                    benefits={profile.benefits}
                    companyName={profile.companyName}
                  />
                </TabsContent>

                <TabsContent value="bookmarks">
                  {/* Match agent selector */}
                  <Form>
                    <div className="mb-4 flex items-center gap-4">
                      <Select
                        onValueChange={handleSelectChange}
                        defaultValue={matchAgentId || ""}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Match Agents" />
                        </SelectTrigger>
                        <SelectContent>
                          {matchAgents.map((agent) => (
                            <SelectItem
                              key={agent.id}
                              value={agent.id}
                              className="text-sm"
                            >
                              {agent.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p>Select a match agent to filter candidates</p>
                    </div>
                  </Form>

                  {/* Display candidates */}
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6 xl:grid-cols-3 xl:gap-8">
                    {candidates.length > 0 ? (
                      candidates.map((candidate) => (
                        <Link
                          to={`/candidates/${candidate.id}`}
                          key={candidate.id}
                          className="flex h-full"
                        >
                          <Card className="relative flex w-9/12 flex-col justify-between overflow-hidden p-0 lg:w-auto">
                            <CardContent className="p-0">
                              <div className="absolute top-2 left-2 z-10">
                                <Badge
                                  variant="secondary"
                                  className="bg-blue text-white"
                                >
                                  {Math.round(
                                    (candidate.matchingSkillsCount /
                                      (matchAgents.find(
                                        (a) => a.id === matchAgentId,
                                      )?.skills?.length || 1)) *
                                      100,
                                  )}
                                  % Match
                                </Badge>
                              </div>
                              <img
                                src={
                                  candidate.userId.avatar ||
                                  "/images/company-day.webp"
                                }
                                alt={`${candidate.userId.firstName}'s avatar`}
                                className="mb-4 h-80 w-full object-cover object-top lg:h-96 xl:h-80"
                              />
                              <div className="my-4 px-4">
                                <h3 className="text-lg font-semibold">
                                  {candidate.userId.firstName}{" "}
                                  {candidate.userId.lastName}
                                </h3>
                                <div className="mt-2">
                                  <div className="flex flex-wrap gap-1">
                                    {candidate.skills.length > 0 ? (
                                      candidate.skills.map(
                                        (skill: SkillType) => (
                                          <Badge
                                            key={skill.title}
                                            variant="outline"
                                            className="text-xs"
                                          >
                                            {skill.title}
                                          </Badge>
                                        ),
                                      )
                                    ) : (
                                      <p className="text-sm text-gray-500">
                                        No skills listed
                                      </p>
                                    )}

                                    % Match
                                  </Badge>
                                </div>
                                {/* Bookmark button */}
                                <div className="absolute top-2 right-2 z-10">
                                  <button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleBookmarkToggle(candidate.id);
                                    }}
                                    className={`rounded-full p-1 ${
                                      bookmarkedCandidates.some(
                                        (bc) => bc.id === candidate.id,
                                      )
                                        ? "text-blue-600"
                                        : "text-gray-400 hover:text-blue-600"
                                    }`}
                                    aria-label={
                                      bookmarkedCandidates.some(
                                        (bc) => bc.id === candidate.id,
                                      )
                                        ? "Remove bookmark"
                                        : "Add bookmark"
                                    }
                                  >
                                    <Bookmark
                                      className="h-5 w-5"
                                      fill={
                                        bookmarkedCandidates.some(
                                          (bc) => bc.id === candidate.id,
                                        )
                                          ? "currentColor"
                                          : "none"
                                      }
                                    />
                                  </button>
                                </div>
                                <img
                                  src={
                                    candidate.userId.avatar ||
                                    "/images/company-day.webp" ||
                                    "/placeholder.svg"
                                  }
                                  alt={`${candidate.userId.firstName}'s avatar`}
                                  className="top-center mb-4 h-80 w-full object-cover object-top lg:h-96 xl:h-80"
                                />
                                <div className="my-4 px-4">
                                  <h3 className="text-lg font-semibold">
                                    {candidate.userId.firstName}{" "}
                                    {candidate.userId.lastName}
                                  </h3>
                                  <div className="mt-2">
                                    <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
                                      {candidate.skills &&
                                      candidate.skills.length > 0 ? (
                                        candidate.skills.map(
                                          (skill: SkillType) => (
                                            <Badge
                                              key={skill.title}
                                              variant="outline"
                                              className="text-xs"
                                            >
                                              {skill.title}
                                            </Badge>
                                          ),
                                        )
                                      ) : (
                                        <p className="text-sm text-gray-500">
                                          No skills listed
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      ))
                    ) : (
                      <div className="col-span-full text-center">
                        <p className="text-gray-500">
                          No candidates found matching your criteria
                        </p>
                      </div>
                    )}
                  </div>
                  {/* Bookmarked candidates section */}
                  <Card className="mt-16 mb-8">
                    <CardContent className="p-6">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-[#252887]">
                          Bookmarked candidates
                        </h2>
                      </div>

                      {bookmarkedCandidates.length > 0 ? (
                        <div className="space-y-4">
                          {bookmarkedCandidates.map((candidate) => (
                            <RecruiterCandidateCard
                              key={candidate.id}
                              candidate={{ ...candidate, isBookmarked: true }}
                              recruiterId={id}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-lg bg-gray-50 p-6 text-center">
                          <p className="text-gray-500">
                            You haven't bookmarked any candidates yet.
                          </p>
                          <p className="mt-2 text-sm text-gray-400">
                            Bookmark candidates that you're interested in to
                            keep track of them here.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </section>
        </main>
      </MaxWidth>
      <Outlet />
    </>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUser(request);

  // 2. Find the recruiter document for this user
  const recruiter = await Recruiter.findOne({ userId: user._id });
  if (!recruiter) {
    return new Response("Recruiter not found", { status: 404 });
  }

  // 3. Grab the form data
  const formData = await request.formData();
  const intent = formData.get("intent");


  if (intent === "show") {
    recruiter.visible = true;
    await Recruiter.findOneAndUpdate({ userId }, { $set: { visible: true } });
    return new Response("Visibility updated", { status: 200 });
  } else if (intent === "hide") {
    recruiter.visible = false;
    await Recruiter.findOneAndUpdate({ userId }, { $set: { visible: false } });
    return new Response("Visibility updated", { status: 200 });
  } else if (intent === "toggleBookmark") {
    const candidateId = formData.get("candidateId");
    if (!candidateId) {
      return new Response("Candidate ID is required", { status: 400 });
    }

    // Check if candidate exists
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return new Response("Candidate not found", { status: 404 });
    }

    // Check if candidate is already bookmarked
    const isBookmarked = recruiter.bookmarkedCandidates.some(
      (id) => id.toString() === candidateId,
    );

    if (isBookmarked) {
      // Remove bookmark
      await Recruiter.findByIdAndUpdate(recruiter._id, {
        $pull: { bookmarkedCandidates: candidateId },
      });
    } else {
      // Add bookmark
      await Recruiter.findByIdAndUpdate(recruiter._id, {
        $addToSet: { bookmarkedCandidates: candidateId },
      });
    }

    return new Response("Bookmark updated", { status: 200 });
  } else {
    return new Response("Invalid intent", { status: 400 });
  }
  // 4a. Patching just the description
  if (intent === "patch-description") {
    const newDesc = (formData.get("description") as string) || "";
    await Recruiter.findByIdAndUpdate(recruiter._id, {
      $set: { description: newDesc },
    });
    // Return the updated description so useFetcher can pick it up
    return { updatedDescription: newDesc };
  }

  // 4b. Toggle visibility on show/hide
  if (intent === "show" || intent === "hide") {
    const visible = intent === "show";
    await Recruiter.findOneAndUpdate(
      { userId: user._id },
      { $set: { visible } },
    );
    return new Response("Visibility updated", { status: 200 });
  }

  // 4c. Unknown intent
  return new Response("Invalid intent", { status: 400 });
}

export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    return (
      <MaxWidth>
        <div className="py-8">
          <h1 className="mb-4 text-2xl font-bold">
            {error.status} {error.statusText}
          </h1>
          <p>{error.data}</p>
        </div>
      </MaxWidth>
    );
  }
  return (
    <MaxWidth>
      <h1 className="py-8 font-bold text-red-500">
        {error instanceof Error
          ? `${error.name}: ${error.message}`
          : "An unknown error occurred"}
      </h1>
    </MaxWidth>
  );
}
