import { useState } from "react";
import {
  isRouteErrorResponse,
  Link,
  Outlet,
  useFetcher,
  useLoaderData,
  useRouteError,
} from "react-router";
import { EyeOff, Eye } from "lucide-react";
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
import { MatchAgentButton } from "~/components/recruiter/matchagent/MatchAgentButton";
import { type MatchAgent } from "~/components/recruiter/matchagent/MatchAgentModal";
import type { Route } from "../+types/home";
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";

interface ContactPerson {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  avatar: string | null;
  isPrimary: boolean;
}

// Get bookmarked candidates (empty for now as we don't have that data)
interface Candidate {
  id: string;
  name: string;
  email: string;
  skills: string[];
  experience: number;
}

interface MatchAgentData {
  _id: string;
  title: string;
  skills?: Array<{ _id: string; title: string }>;
  sendEmail?: boolean;
}

export async function loader({ request }: Route.LoaderArgs) {
  const userId = await getUser(request);

  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }
  const recruiter = await Recruiter.findOne({ userId: user._id }).populate(
    "benefits",
  );
  // Transform the real data to match the expected format in the component
  if (!recruiter) {
    throw new Error("Recruiter not found");
  }
  console.log("Recruiter data:", recruiter);

  // Transform benefits to ensure they have the correct structure
  const transformedBenefits =
    recruiter.benefits?.map((benefit: any) => ({
      _id: benefit._id.toString(),
      title: benefit.title,
      icon: benefit.icon || "checkmark", // Provide a default if missing
    })) || [];

  const profile = {
    _id: recruiter._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar || "https://picsum.photos/200/300",
    jobTitle: recruiter.jobTitle || "",
    phoneNumber: recruiter.phoneNumber || "",
    email: user.email,
    companyName: recruiter.companyName || "",
    companyWebsiteLink: recruiter.companyWebsiteLink || "",
    jobPostsLinks: recruiter.jobPostsLinks || [],
    companyImage: null,
    address: recruiter.address || {
      street: "",
      city: "",
      postalCode: "",
    },
    benefits: transformedBenefits,
    description: recruiter.description || "",
    internDescription: recruiter.internDescription || "",
    matchAgent: recruiter.matchAgent || [],
    contactPersons:
      recruiter.contactPersons?.map((person: any) => ({
        id: person._id.toString(),
        firstName: person.firstName || "",
        lastName: person.lastName || "",
        jobTitle: person.jobTitle || "",
        email: person.email || "",
        avatar: person.avatar || null,
        isPrimary: person.isPrimary || false,
      })) || [],
    cover: user.cover || "https://picsum.photos/200/300",
    visible: recruiter.visible || false,
  };

  // If no contact persons are defined, create a default one based on the user
  if (!profile.contactPersons || profile.contactPersons.length === 0) {
    profile.contactPersons = [
      {
        id: "default",
        firstName: user.firstName,
        lastName: user.lastName,
        jobTitle: "",
        email: user.email,
        avatar: null,
        isPrimary: true,
      },
    ];
  }

  const bookmarkedCandidates: Candidate[] = [];

  return { profile, candidates: bookmarkedCandidates };
}

export default function ProfilePage() {
  const visibilityFetcher = useFetcher();
  const { profile, candidates } = useLoaderData();
  const [activeTab, setActiveTab] = useState("profile");
  const contacts = profile.contactPersons;
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [matchAgents, setMatchAgents] = useState<MatchAgent[]>(
    profile.matchAgent
      ? profile.matchAgent.map((agent: MatchAgentData) => ({
          _id: agent._id,
          title: agent.title,
          skills: agent.skills || [],
          sendEmail: Boolean(agent.sendEmail),
        }))
      : [],
  );

  const handleVisibilityChange = (enabled: boolean) => {
    visibilityFetcher.submit(
      {
        intent: enabled ? "show" : "hide",
      },
      { method: "POST" },
    );
  };

  const handleAddMatchAgent = (newAgent: Omit<MatchAgent, "_id">) => {
    // In a real app, you'd make an API call here
    const agentWithId: MatchAgent = {
      ...newAgent,
      _id: `new-${Date.now()}`, // Temporary ID for demo, your API would provide a real one
    };

    setMatchAgents([...matchAgents, agentWithId]);
  };

  const handleDeleteMatchAgent = (id: string) => {
    // In a real app, you'd make an API call here
    setMatchAgents(matchAgents.filter((agent) => agent._id !== id));
  };

  return (
    <>
      <Cover imageUrl={profile.cover} edit={true} />
      <MaxWidth paddingY={true}>
        <main className="relative grid gap-y-6 md:grid-cols-5 md:gap-x-12 lg:grid-cols-4">
          {/* Sidebar */}
          <aside className="col-span-1 flex flex-col gap-6 md:sticky md:top-24 md:col-span-2 lg:col-span-1">
            {(activeTab === "profile" || activeTab === "bookmarks") && (
              <>
                <CompanyDetails
                  firstName={profile.firstName}
                  lastName={profile.lastName}
                  avatar={profile.avatar}
                  jobTitle={profile.jobTitle}
                  phoneNumber={profile.phoneNumber}
                  email={profile.email}
                  companyName={profile.companyName}
                  companyWebsiteLink={profile.companyWebsiteLink}
                  jobPostsLinks={profile.jobPostsLinks}
                  edit={true}
                  companyImage={profile.companyImage}
                  showContactPerson={false}
                  address={profile.address}
                  benefits={profile.benefits}
                  key={profile.avatar} // forces re-render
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
                  contacts={contacts}
                  edit={true}
                  isLoading={isLoading}
                />
              </>
            )}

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
                  <TabsList>
                    <TabsTrigger value="profile">Your profile</TabsTrigger>
                    <TabsTrigger value="bookmarks">
                      Candidates for you
                    </TabsTrigger>
                  </TabsList>

                  <div className="flex gap-2">
                    {/* <MatchAgentButton
                      variant="outline"
                      matchAgents={matchAgents}
                      onAddMatchAgent={handleAddMatchAgent}
                      onDeleteMatchAgent={handleDeleteMatchAgent}
                      maxAgents={4}
                    /> */}
                    <Button variant="outline" className="">
                      <Link to="/recruiter/matchagents">Match Agents</Link>
                    </Button>

                    <Button asChild>
                      <Link to="/recruiter/edit">Edit</Link>
                    </Button>
                  </div>
                </div>

                <TabsContent value="profile">
                  {profile && (
                    <AdditionalDetailsRecruiter
                      description={profile.description}
                      edit={true}
                      internDescription={profile.internDescription}
                      jobPostsLink={profile.jobPostsLinks?.[0]}
                      matchAgent={profile.matchAgent}
                      benefits={profile.benefits}
                      companyName={profile.companyName}
                    />
                  )}
                </TabsContent>

                <TabsContent value="bookmarks">
                  <div className="grid gap-4">
                    <h2 className="text-2xl font-bold">
                      Bookmarked Candidates
                    </h2>
                    {/* BookmarkedCandidates component would go here */}
                    <p>
                      You have {candidates?.length || 0} bookmarked candidates.
                    </p>
                  </div>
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
  const userId = await getUser(request);
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const recruiter = await Recruiter.findOne({ userId });
  if (!recruiter) return new Response("Recruiter not found", { status: 404 });

  const formData = await request.formData();
  const intent = formData.get("intent");
  console.log("🔍 Før toggle:", recruiter.visible); // Log før ændring
  if (intent === "show") {
    recruiter.visible = true;
  } else if (intent === "hide") {
    recruiter.visible = false;
  } else {
    return new Response("Invalid intent", { status: 400 });
  }
  await Recruiter.findOneAndUpdate(
    { userId },
    { $set: { visible: intent === "show" } },
    { new: true },
  );
  console.log("✅ Efter toggle:", recruiter.visible); // Log efter ændring

  return new Response("Visibility updated", { status: 200 });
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
