import { useState } from "react";
import {
  isRouteErrorResponse,
  Link,
  redirect,
  useFetcher,
  useLoaderData,
  useRouteError,
} from "react-router";
import { EyeOff } from "lucide-react";

import { MaxWidth } from "~/components/recruiter/MaxWidth";
import { CompanyDetails } from "~/components/recruiter/CompanyDetail";
import { AdditionalDetailsRecruiter } from "~/components/recruiter/AdditionalDetailsRecruiter";
import { Cover } from "~/components/recruiter/Cover";
import { ToggleButton } from "~/components/recruiter/ToggleButton";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";

import { MatchAgentButton } from "~/components/recruiter/matchagent/MatchAgentButton";
import { type MatchAgent } from "~/components/recruiter/matchagent/MatchAgentModal";

interface MatchAgentData {
  _id: string;
  title: string;
  skills?: Array<{ _id: string; title: string }>;
  sendEmail?: boolean;
}

export async function loader() {
  const dummyRecruiter = {
    firstName: "Alice",
    lastName: "Johnson",
    avatar:
      "https://res.cloudinary.com/do9tuulrz/image/upload/w_318,h_318,c_thumb,g_face,z_0.75/v1741253042/companyImages/evygnynfwlt3pbycjjiv.png",
    jobTitle: "Senior Tech Recruiter",
    phoneNumber: "+1 234 567 8901",
    email: "alice.johnson@techhire.com",
    companyName: "TechHire Solutions",
    companyWebsiteLink: "https://techhire.com",
    jobPostsLinks: ["https://techhire.com/jobs"],
    companyImage: null,
    address: {
      street: "123 Main St",
      city: "San Francisco",
      postalCode: "94105",
    },
    benefits: [
      { _id: "1", title: "Health Insurance", icon: "checkmark" },
      { _id: "2", title: "401(k) Matching", icon: "pension" },
      { _id: "3", title: "Remote Work", icon: "remote" },
    ],
    description: "Connecting top talent with innovative companies.",
    internDescription:
      "We offer internship programs in tech and business fields.",
    matchAgent: [
      {
        _id: "1",
        title: "Frontend Developer",
        skills: [
          { _id: "s1", title: "JavaScript" },
          { _id: "s2", title: "React" },
        ],
      },
      {
        _id: "2",
        title: "Backend Developer",
        skills: [
          { _id: "s3", title: "Python" },
          { _id: "s4", title: "Node.js" },
        ],
      },
    ],
    cover: null,
    visible: true,
  };

  const dummyCandidates = [
    {
      firstName: "Jane",
      avatar: null,
      education: [{ title: "Computer Science" }],
      skills: [{ title: "JavaScript" }, { title: "React" }],
    },
    {
      firstName: "John",
      avatar: null,
      education: [{ title: "Business Administration" }],
      skills: [{ title: "Excel" }, { title: "Communication" }],
    },
    {
      firstName: "Emily",
      avatar: null,
      education: [{ title: "Data Science" }],
      skills: [{ title: "Python" }, { title: "Machine Learning" }],
    },
  ];

  return { profile: dummyRecruiter, candidates: dummyCandidates };
}

export default function ProfilePage() {
  const visibilityFetcher = useFetcher();
  const { profile, candidates } = useLoaderData();
  const [activeTab, setActiveTab] = useState("profile");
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
          <aside className="col-span-1 flex flex-col gap-6 md:col-span-2 lg:col-span-1 md:sticky md:top-24">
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
              showContactPerson={activeTab === "profile"}
              address={profile.address}
              benefits={profile.benefits}
            />

            <Card>
              <CardContent className="flex flex-col items-center p-6 gap-4">
                <div className="text-center dark:text-slate-200">
                  <h3 className="font-bold">Profile Visibility</h3>
                  <p>{profile.visible ? "Visible" : "Hidden"}</p>
                </div>

                <visibilityFetcher.Form
                  method="post"
                  className="flex flex-row gap-2 items-center mb-2"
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
                    <EyeOff size={20} />
                  </Button>
                </visibilityFetcher.Form>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content */}
          <section className="relative md:col-span-3 col-span-full">
            <div className="sticky top-24 z-10 bg-white dark:bg-gray-900 pb-4">
              <Tabs
                defaultValue="profile"
                value={activeTab}
                onValueChange={setActiveTab}
                className="w-full mb-8"
              >
                <div className="flex justify-between items-center mb-4">
                  <TabsList>
                    <TabsTrigger value="profile">Your profile</TabsTrigger>
                    <TabsTrigger value="bookmarks">
                      Candidates for you
                    </TabsTrigger>
                  </TabsList>

                  <div className="flex gap-2">
                    <MatchAgentButton
                      variant="outline"
                      matchAgents={matchAgents}
                      onAddMatchAgent={handleAddMatchAgent}
                      onDeleteMatchAgent={handleDeleteMatchAgent}
                      maxAgents={4}
                    />

                    <Button asChild>
                      <Link to="/recruiter-profile/edit/general-details">
                        Edit
                      </Link>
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
    </>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    return (
      <MaxWidth>
        <div className="py-8">
          <h1 className="text-2xl font-bold mb-4">
            {error.status} {error.statusText}
          </h1>
          <p>{error.data}</p>
        </div>
      </MaxWidth>
    );
  }
  return (
    <MaxWidth>
      <h1 className="font-bold text-red-500 py-8">
        {error instanceof Error
          ? `${error.name}: ${error.message}`
          : "An unknown error occurred"}
      </h1>
    </MaxWidth>
  );
}
