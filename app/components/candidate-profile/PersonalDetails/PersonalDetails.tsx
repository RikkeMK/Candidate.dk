import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import AvatarComponent from "./AvatarComponent";
import ExternalLinks from "./ExternalLinks";
import EditButton from "~/components/EditButton";

interface PersonalDetailsProps {
  avatar?: string;
  firstName?: string;
  lastName?: string;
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
}

export default function PersonalDetails({
  avatar,
  firstName,
  lastName,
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
  isAuthenticated = false,
}: PersonalDetailsProps) {
  const isOwner = viewMode === "owner";
  const showContactButton = contactEmail && (isAuthenticated || isOwner);

  return (
    <div className="relative pt-20">
      <Card className="relative px-6 pt-20 pb-6 text-center">
        {editable && (
          <div className="absolute top-0 right-0 z-10 m-4">
            <EditButton to="general" title="Edit general info" />
          </div>
        )}
        <div className="relative -mt-20 mb-2 overflow-visible md:-mt-26">
          <AvatarComponent
            avatar={avatar}
            firstName={firstName}
            lastName={lastName}
            alt={`${firstName || ""} ${lastName || ""}'s avatar`}
            isOwner={isOwner}
          />
        </div>

        <CardHeader className="mt-10 pb-0">
          <CardTitle>
            {[firstName, lastName].filter(Boolean).join(" ")}
          </CardTitle>
          {education && (
            <div className="text-sm text-gray-500">{education}</div>
          )}
        </CardHeader>

        <CardContent className="flex flex-col items-center text-sm">
          {externalLinks.length > 0 && <ExternalLinks links={externalLinks} />}
          {portfolioLink && (
            <Button asChild>
              <a href={portfolioLink} target="_blank" rel="noopener noreferrer">
                Portfolio
              </a>
            </Button>
          )}
          {showContactButton ? (
            <Button asChild className="mt-4 mb-2">
              <a href={`mailto:${contactEmail}`} rel="noopener noreferrer">
                Contact
              </a>
            </Button>
          ) : contactEmail && !isAuthenticated && !isOwner ? (
            <Button
              variant="outline"
              asChild
              className="mt-4 mb-2"
              onClick={(e) => {
                e.preventDefault();
                // You can redirect to login or show a login prompt
                window.location.href = "/signin";
              }}
            >
              <a href="/signin">Sign in to contact</a>
            </Button>
          ) : null}

          <div className="mt-3 w-full space-y-2">
            {languages?.length > 0 && (
              <div>
                <strong>Languages</strong>
                <div>{languages.join(", ")}</div>
              </div>
            )}

            {age && (
              <div>
                <strong>Age</strong>
                <div>{age}</div>
              </div>
            )}

            {(city || postalCode) && (
              <div>
                <strong>Location</strong>
                <div>
                  {`${city || ""}${city && postalCode ? ", " : ""}${postalCode || ""}`}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
