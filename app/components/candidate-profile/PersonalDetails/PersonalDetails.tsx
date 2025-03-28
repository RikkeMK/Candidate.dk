import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import AvatarComponent from "./AvatarComponent";
import ExternalLinks from "./ExternalLinks";
import { PencilIcon } from "lucide-react";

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
      <Card className="pt-20 pb-6 px-6 text-center relative">
        {editable && (
          <button className="absolute top-4 right-4">
            <PencilIcon className="h-4 w-4"/>
          </button>
        )}

        <AvatarComponent
          avatar={avatar}
          alt={`${firstName || ""} ${lastName || ""}`}
        />

        <CardHeader className="mt-8">
          <CardTitle>
            {[firstName, lastName].filter(Boolean).join(" ")}
          </CardTitle>
          {education ? (
            <div className="text-sm text-gray-500">{education}</div>
          ) : (
            <div className="text-sm italic text-gray-400">
              No education added
            </div>
          )}
        </CardHeader>

        <CardContent className="flex flex-col gap-3 items-center text-sm">
          {externalLinks.length > 0 && <ExternalLinks links={externalLinks} />}
          {portfolioLink && (
            <Button asChild className="mt-2">
              <a href={portfolioLink} target="_blank" rel="noopener noreferrer">
                Portfolio
              </a>
            </Button>
          )}

          <div className="w-full space-y-2 mt-3">
            <div>
              <strong>Languages</strong>
              <div>
                {languages?.join(", ") || (
                  <span className="italic text-gray-400">
                    No languages added
                  </span>
                )}
              </div>
            </div>

            <div>
              <strong>Age</strong>
              <div>
                {age || (
                  <span className="italic text-gray-400">No age added</span>
                )}
              </div>
            </div>

            <div>
              <strong>Location</strong>
              <div>
                {city || postalCode ? (
                  `${city || ""}${city && postalCode ? ", " : ""}${postalCode || ""}`
                ) : (
                  <span className="italic text-gray-400">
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
