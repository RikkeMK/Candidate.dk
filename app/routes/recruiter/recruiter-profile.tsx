"use client";

import { useState } from "react";
import {
  isRouteErrorResponse,
  Link,
  useFetcher,
  useLoaderData,
  useRouteError,
} from "react-router";
import { EyeOff } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

import { MaxWidth } from "~/components/recruiter/MaxWidth";
import { CompanyDetails } from "~/components/recruiter/CompanyDetail";
import { AdditionalDetailsRecruiter } from "~/components/recruiter/AdditionalDetailsRecruiter";
import { Cover } from "~/components/recruiter/Cover";
import { ToggleButton } from "~/components/recruiter/ToggleButton";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { ContactPersonCard } from "~/components/recruiter/ContactPersonCard";
import {
  addContactPerson,
  updateContactPerson,
  removeContactPerson,
} from "../..//actions/recruiter-actions";

interface ContactPerson {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  avatar: string | null;
  isPrimary: boolean;
}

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
    _id: "recruiter123", // Added _id for the recruiter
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
    contactPersons: [
      {
        id: "default",
        firstName: "Alice",
        lastName: "Johnson",
        jobTitle: "Senior Tech Recruiter",
        email: "alice.johnson@techhire.com",
        avatar:
          "https://res.cloudinary.com/do9tuulrz/image/upload/w_318,h_318,c_thumb,g_face,z_0.75/v1741253042/companyImages/evygnynfwlt3pbycjjiv.png",
        isPrimary: true,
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
  const [contacts, setContacts] = useState(
    profile.contactPersons || [
      {
        id: "default",
        firstName: profile.firstName,
        lastName: profile.lastName,
        jobTitle: profile.jobTitle,
        email: profile.email,
        avatar: profile.avatar,
        isPrimary: true,
      },
    ],
  );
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

  const handleAddContact = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      // Create a new contact with default values
      const newContact = {
        firstName: "",
        lastName: "",
        jobTitle: "",
        email: "",
        avatar: null,
        isPrimary: false,
      };

      // In a real app, this would call the server action
      const result = await addContactPerson(profile._id, newContact);

      if (result.success) {
        // Optimistically update the UI
        setContacts([
          ...contacts,
          { ...newContact, id: result.contactId || uuidv4() },
        ]);
      } else {
        setErrorMessage(result.error || "Failed to add contact person");
      }
    } catch (error) {
      setErrorMessage(
        (error as Error).message || "An unexpected error occurred",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveContact = async (id: string) => {
    try {
      // In a real app, this would call the server action
      const result = await removeContactPerson(profile._id, id);

      if (result.success) {
        // If removing the primary contact, make the first remaining contact primary
        const removingPrimary = contacts.find(
          (c: ContactPerson) => c.id === id,
        )?.isPrimary;
        let updatedContacts = contacts.filter(
          (contact: ContactPerson) => contact.id !== id,
        );

        if (removingPrimary && updatedContacts.length > 0) {
          updatedContacts = updatedContacts.map(
            (contact: ContactPerson, index: Number) =>
              index === 0 ? { ...contact, isPrimary: true } : contact,
          );
        }

        setContacts(updatedContacts);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  };

  const handleUpdateContact = async (
    id: string,
    field: string,
    value: string | boolean,
  ) => {
    try {
      // In a real app, this would call the server action
      const result = await updateContactPerson(profile._id, id, field, value);

      if (result.success) {
        // If setting a contact as primary, unset primary for all others
        if (field === "isPrimary" && value === true) {
          setContacts(
            contacts.map((contact: ContactPerson) =>
              contact.id === id
                ? { ...contact, [field]: value }
                : { ...contact, isPrimary: false },
            ),
          );
        } else {
          setContacts(
            contacts.map((contact: ContactPerson) =>
              contact.id === id ? { ...contact, [field]: value } : contact,
            ),
          );
        }
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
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
                  edit={false}
                  companyImage={profile.companyImage}
                  showContactPerson={false}
                  address={profile.address}
                  benefits={profile.benefits}
                />

                {errorMessage && (
                  <div
                    className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
                    role="alert"
                  >
                    <span className="block sm:inline">{errorMessage}</span>
                    <span
                      className="absolute top-0 bottom-0 right-0 px-4 py-3"
                      onClick={() => setErrorMessage(null)}
                    >
                      <svg
                        className="fill-current h-6 w-6 text-red-500"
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
                  onAddContact={handleAddContact}
                  onRemoveContact={handleRemoveContact}
                  onUpdateContact={handleUpdateContact}
                  edit={true}
                  isLoading={isLoading}
                />
              </>
            )}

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
                    <Button variant="outline" asChild>
                      <Link to="/recruiter-profile/match-agent">
                        Match Agents
                      </Link>
                    </Button>

                    <Button asChild>
                      <Link to="/recruiter-profile/edit/general-details">
                        Edit
                      </Link>
                    </Button>
                  </div>

                  {/* <div className="flex gap-2">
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
                  </div> */}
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
