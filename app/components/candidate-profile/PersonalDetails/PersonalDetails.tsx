import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import AvatarComponent from "./AvatarComponent";
import ExternalLinks from "./ExternalLinks";
import EditButton from "~/components/EditButton";

interface PersonalDetailsProps {
  avatar?: string;
  firstName?: string;
  lastName?: string;
  education?: string;
  languages?: string[];
  age?: number;
  city?: string;
  postalCode?: string;
  portfolioLink?: string;
  externalLinks?: string[];
  editable?: boolean;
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
  externalLinks = [],
  editable = false,
}: PersonalDetailsProps) {
  return (
    <div className="relative pt-20">
      <Card className="relative px-6 pt-20 pb-6 text-center">
        <AvatarComponent
          avatar={avatar}
          alt={`${firstName || ""} ${lastName || ""}`}
        />
        <div className="absolute top-5 right-6 ml-2 flex justify-end">
          {editable && (
            <EditButton to="edit/general" title="Edit general info" />
          )}
        </div>

        <CardHeader className="mt-8">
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

        <CardContent className="flex flex-col items-center gap-3 text-sm">
          {externalLinks.length > 0 && <ExternalLinks links={externalLinks} />}
          {portfolioLink && (
            <Button asChild className="mt-2">
              <a href={portfolioLink} target="_blank" rel="noopener noreferrer">
                Portfolio
              </a>
            </Button>
          )}

          <div className="mt-3 w-full space-y-2">
            <div>
              <strong>Languages</strong>
              <div>
                {languages?.join(", ") || (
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
