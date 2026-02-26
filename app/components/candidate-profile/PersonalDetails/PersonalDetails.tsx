import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import AvatarComponent from "./AvatarComponent";
import ExternalLinks from "./ExternalLinks";
import EditButton from "~/components/EditButton";
import { useFetcher } from "react-router";

interface PersonalDetailsProps {
  avatar?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  education?: string;
  languages?: string[];
  age?: number | null;
  city?: string | null;
  postalCode?: string | null;
  portfolioLink?: string | null;
  contactEmail?: string | null;
  externalLinks?: string[];
  editable?: boolean;
  viewMode?: "public" | "owner";
  isAuthenticated?: boolean;
  candidateId?: string;
  userRole?: string;
}

export default function PersonalDetails({
  avatar,
  firstName,
  lastName,
  email,
  education,
  languages,
  age,
  city,
  postalCode,
  portfolioLink,
  contactEmail,
  externalLinks = [],
  editable = false,
  viewMode = "public",
  isAuthenticated = true,
  candidateId,
  userRole,
}: PersonalDetailsProps) {
  // Determine if the current user is the owner of the profile
  const isOwner = viewMode === "owner";
  const showContactButton = contactEmail && (isAuthenticated || isOwner);
  const contactFetcher = useFetcher();

  // Handle contact button click
  const handleContactClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Check if user is a recruiter
    const isRecruiter = userRole === "recruiter";

    if (isAuthenticated && isRecruiter && candidateId) {
      // Create form data
      const formData = new FormData();
      formData.append("candidateId", candidateId);

      try {
        // Submit the form to create the contact log
        contactFetcher.submit(formData, {
          method: "post",
          action: "/profile-snapshot",
        });
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    }
  };

  return (
    <div className="relative pt-20">
      <Card className="relative px-6 pt-20 pb-6 text-center">
        {/* Position EditButton in the absolute top right corner of the component */}
        {editable && (
          <div className="absolute top-0 right-0 z-10 m-4">
            <EditButton to="general" title="Edit general info" />
          </div>
        )}
        {/* Avatar section */}
        <div className="relative -mt-20 mb-2 overflow-visible md:-mt-26">
          <AvatarComponent
            avatar={avatar}
            firstName={firstName}
            lastName={lastName}
            alt={`${firstName || ""} ${lastName || ""}'s avatar`}
            isOwner={isOwner} // Pass isOwner explicitly
            editPath={isOwner ? "edit-avatarimage" : undefined} // Pass editPath only if isOwner is true
          />
        </div>

        <CardHeader className="mt-10 pb-0">
          <CardTitle>
            {[firstName, lastName].filter(Boolean).join(" ")}
          </CardTitle>
          {education ? (
            <div className="text-sm text-gray-500">{education}</div>
          ) : (
            <div className="text-sm text-gray-400 italic">
              No education added
            </div>
          )}
        </CardHeader>

        <CardContent className="flex flex-col items-center pt-2 text-sm">
          {externalLinks.length > 0 && <ExternalLinks links={externalLinks} />}
          {portfolioLink && (
            <Button asChild>
              <a href={portfolioLink} target="_blank" rel="noopener noreferrer">
                Portfolio
              </a>
            </Button>
          )}

          {(isAuthenticated || isOwner) && (contactEmail || email) && (
            <Button asChild className="mt-4 mb-2">
              <a
                href={`mailto:${contactEmail || email}`}
                rel="noopener noreferrer"
                onClick={handleContactClick}
              >
                Contact
              </a>
            </Button>
          )}

          {contactEmail && !showContactButton && (
            <div className="mt-4 mb-2 text-sm text-gray-500">
              Sign in to contact this candidate
            </div>
          )}

          <div className="mt-3 w-full space-y-2">
            <div>
              <strong>Languages</strong>
              <div>
                {languages && languages.length > 0 ? (
                  languages.join(", ")
                ) : (
                  <span className="text-gray-400 italic">
                    No languages added
                  </span>
                )}
              </div>
            </div>

            <div>
              <strong>Age</strong>
              <div>
                {age || (
                  <span className="text-gray-400 italic">No age added</span>
                )}
              </div>
            </div>

            <div>
              <strong>Location</strong>
              <div>
                {city || postalCode ? (
                  `${city || ""}${city && postalCode ? ", " : ""}${postalCode || ""}`
                ) : (
                  <span className="text-gray-400 italic">
                    No location added
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
