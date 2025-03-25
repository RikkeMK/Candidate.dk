import { useState } from "react";
// import { getUser } from "~/services";
import { recruiterData } from "~/dummydata/recruiterData";
import mongoose from "mongoose";

import { MaxWidth } from "~/components/recruiter/MaxWidth";
import { CompanyDetails } from "~/components/recruiter/CompanyDetail";
import { AdditionalDetailsRecruiter } from "~/components/recruiter/AdditionalDetailsRecruiter"; // Add this line
import { Cover } from "~/components/recruiter/Cover";
import { ToggleButton } from "~/components/recruiter/ToggleButton";
import {
  isRouteErrorResponse,
  Link,
  redirect,
  useFetcher,
  useLoaderData,
  useRouteError,
} from "react-router";
import { EyeOff } from "lucide-react";
import { Button } from "@headlessui/react";

// export async function loader({ request }) {
//   const user = await getUser(request.headers.get("Cookie"));

// if (!user.loggedIn) {
//   throw redirect("/login");
// }

// if (!user.role === "recruiter") {
//   throw redirect("/login"); // if logged in -> automatically redirects to candidates page
// }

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
    companyImage:
      "https://res.cloudinary.com/do9tuulrz/image/upload/w_318,h_318,c_thumb,g_face,z_0.75/v1741253042/companyImages/evygnynfwlt3pbycjjiv.png",
    address: "123 Main St, San Francisco, CA",
    benefits: ["Health Insurance", "401(k) Matching", "Remote Work"],
    description: "Connecting top talent with innovative companies.",
    internDescription:
      "We offer internship programs in tech and business fields.",
    matchAgent: {
      preferredSkills: ["JavaScript", "Python", "Leadership"],
      experienceLevel: "Mid-Senior",
    },
    cover:
      "https://res.cloudinary.com/do9tuulrz/image/upload/f_auto,q_auto,c_crop,w_iw,h_352/v1741254139/covers/l3dug2rzyk5yf4dkz0ff.jpg",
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

// const profile = await mongoose.models.Recruiter.findById(user.id)
//   .populate({
//     path: "bookmarkedCandidates",
//     populate: {
//       path: "education",
//       model: "Education",
//     },
//   })
//   .populate({
//     path: "matchAgent",
//     model: "MatchAgent",
//     populate: {
//       path: "skills",
//       model: "Skill",
//     },
//   })
//   .populate("benefits");

// const candidates = await mongoose.models.Candidate.find({ visible: true })
//   .select("firstName avatar education skills")
//   .populate("skills", "title -_id")
//   .populate("education", "title -_id");

// if (!profile) {
//   throw new Response(`Can't find profile id ${user.id}`, {
//     status: 404,
//   });
// }

// return Response.json({ profile, candidates });

export default function ProfilePage() {
  const visibilityFetcher = useFetcher();
  const [view, setView] = useState("profile");
  const { profile, candidates } = useLoaderData();

  return (
    <>
      <Cover imageUrl={profile.cover} edit={true} />
      <MaxWidth paddingY={true}>
        <main className="relative grid gap-y-6 md:grid-cols-5 md:gap-x-12 lg:grid-cols-4">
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
              showContactPerson={view === "profile"}
              address={profile.address}
              benefits={profile.benefits}
            />
            <visibilityFetcher.Form
              method="post"
              className="flex flex-col items-center bg-secondary dark:bg-slate-900 rounded-2xl p-6 shadow-md gap-4"
            >
              <div className="text-center dark:text-slate-200">
                <h3 className="font-bold">Profile Visibility</h3>
                <p>{profile.visible ? "Visible" : "Hidden"}</p>
              </div>
              <div className="flex flex-row gap-2 items-center mb-2">
                <button type="submit" name="intent" value="hide">
                  <EyeOff
                    className={
                      profile.visible
                        ? "text-gray-400"
                        : "text-black dark:text-white"
                    }
                  />
                </button>
                <ToggleButton
                  enabled={profile.visible}
                  onChange={(enabled) => {
                    visibilityFetcher.submit(
                      {
                        intent: enabled ? "show" : "hide",
                      },
                      { method: "POST" },
                    );
                  }}
                  value={profile.visible}
                />
                <button type="submit" name="intent" value="show">
                  <EyeOff
                    className={
                      profile.visible
                        ? "text-black dark:text-white"
                        : "text-gray-400"
                    }
                  />
                </button>
              </div>
            </visibilityFetcher.Form>
          </aside>

          <section className="relative grid grid-cols-6 gap-y-6 md:col-span-3 md:gap-x-6">
            <div className="col-span-full relative">
              <div className="md:flex justify-between w-full sticky top-24">
                <div className="w-full">
                  <div className="flex flex-wrap gap-4 justify-between mb-12">
                    <div className="flex items-start gap-6 transition-all font-semibold">
                      <button
                        className={
                          view === "profile"
                            ? "border-b-2 border-b-primary pb-2 text-slate-800 dark:text-slate-200"
                            : "pb-2 text-slate-400 hover:text-slate-800"
                        }
                        onClick={() => setView("profile")}
                        aria-label="Show your profile"
                      >
                        Your profile
                      </button>
                      <button
                        className={
                          view === "bookmarks"
                            ? "border-b-2 border-b-primary pb-2 text-slate-800 dark:text-slate-200"
                            : "pb-2 text-slate-400 hover:text-slate-800"
                        }
                        onClick={() => setView("bookmarks")}
                        aria-label="Show your bookmarked candidates"
                      >
                        Candidates for you
                      </button>
                    </div>

                    <div className="flex gap-1">
                      <Link to="/recruiter-profile/edit/match-agent">
                        <Button
                          title={"Match Agents"}
                          className="bg-gray-200 hover:bg-gray-300"
                        />
                      </Link>
                      <Link to="/recruiter-profile/edit/general-details">
                        <Button title={"Edit"} />
                      </Link>
                    </div>
                  </div>

                  {view === "profile" && profile && (
                    <AdditionalDetailsRecruiter
                      description={profile.description}
                      edit={true}
                      internDescription={profile.internDescription}
                      jobPostsLink={profile.jobPostsLink}
                      matchAgent={profile.matchAgent}
                      benefits={profile.benefits}
                      companyName={profile.companyName}
                    />
                  )}

                  {/* {view === "profile"
                    ? profile && (
                        <AdditionalDetailsRecruiter
                          description={profile.description}
                          edit={true}
                          internDescription={profile.internDescription}
                          jobPostsLink={profile.jobPostsLink}
                          matchAgent={profile.matchAgent}
                          benefits={profile.benefits}
                          companyName={profile.companyName}
                        />
                      )
                    : profile &&
                      candidates && (
                        <BookmarkedCandidates
                          profile={profile}
                          allCandidates={candidates}
                        />
                      )} */}
                </div>
              </div>
            </div>
          </section>
        </main>
      </MaxWidth>
      {/* <Outlet /> */}
    </>
  );
}

// export async function action({ request }) {
//   const user = await getUser(request.headers.get("Cookie"));

//   if (!user.loggedIn) {
//     return redirect("/login");
//   }

//   const form = await request.formData();

//   const recruiter = await mongoose.models.Recruiter.findById(user.id);
//   const makeVisible = form.get("intent") === "show";
//   recruiter.visible = makeVisible;
//   await recruiter.save();
//   return null;
// }

export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    return (
      <div>
        <h1>
          {error.status} {error.statusText}
        </h1>
        <h2>{error.data}</h2>
      </div>
    );
  }
  return (
    <h1 className="font-bold text-red-500">
      {error instanceof Error
        ? `${error.name}: ${error.message}`
        : "An unknown error occurred"}
    </h1>
  );
}
