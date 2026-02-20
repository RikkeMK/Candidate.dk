import { Link } from "react-router";
import { useState } from "react";
import { EditButton } from "./EditButton";
import { ExternalLinks } from "./ExternalLinks";
import { AvatarWrapper } from "./AvatarWrapper";
import { AvatarImage } from "./AvatarImage";
import { CompanyImageWrapper } from "./CompanyImageWrapper";
import { CompanyImage } from "./CompanyImage";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import type { BenefitType } from "~/db/models/Benefit";
import AvatarComponent from "../candidate-profile/PersonalDetails/AvatarComponent";

interface CompanyDetailsProps {
  avatar: string;
  edit?: boolean;
  editAvatarPath?: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  benefits?: BenefitType[];
  phoneNumber?: string;
  address?: {
    city?: string;
    postalCode?: string;
    street?: string;
  };
  companyName?: string;
  companyImage?: string;
  companyWebsiteLink?: string;
  email?: string;
  status?: string[];
  externalLinks?: string[];
  jobPostsLinks?: string[];
  editable?: boolean;
  viewMode?: "public" | "owner";
  showContactPerson?: boolean;
  className?: string;
}

export const CompanyDetails: React.FC<CompanyDetailsProps> = ({
  avatar,
  edit = false,
  editAvatarPath = "",
  firstName,
  lastName,
  jobTitle,
  benefits,
  address,
  companyName,
  companyImage,
  companyWebsiteLink,
  email,
  status = [],
  externalLinks = [],
  editable = false,
  viewMode = "public",
  showContactPerson,
  className,
}) => {
  const [previewAvatar, setPreviewAvatar] = useState(avatar);
  const isOwner = edit;

  return (
    <section className={className}>
      <div className="relative">
        <Card className="relative px-6 pt-20 pb-6 text-center">
          {/* Position EditButton in the absolute top right corner of the component */}
          {editable && (
            <div className="absolute top-0 right-0 z-10 m-4">
              <EditButton to="edit-recruiter" title="Edit general info" />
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
              editPath={editAvatarPath} // Pass editPath only if isOwner is true
            />
          </div>

          <CardHeader className="mt-10 pb-0">
            <CardTitle>{companyName}</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col items-center pt-2 text-sm">
            {address?.city && address?.postalCode && address?.street && (
              <p className="mt-1 text-sm capitalize">
                {address.street}
                <br />
                {address.postalCode}, {address.city}
              </p>
            )}
            <ExternalLinks
              links={companyWebsiteLink ? [companyWebsiteLink] : []}
            />
          </CardContent>
        </Card>
      </div>

      {showContactPerson && (
        <Card className="relative my-4">
          <CardContent className="flex flex-col items-center py-4">
            {editable ? (
              <CompanyImageWrapper edit={true}>
                <CompanyImage
                  companyImage={companyImage || "default-image-url"}
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all hover:opacity-100">
                  <EditButton
                    to="edit/company-image"
                    title="Edit Company Image"
                    withBackground
                  />
                </div>
              </CompanyImageWrapper>
            ) : (
              <CompanyImageWrapper edit={false}>
                <CompanyImage
                  companyImage={companyImage || "default-image-url"}
                />
              </CompanyImageWrapper>
            )}

            <div className="mt-2 flex w-full flex-col items-center justify-center text-center text-sm">
              {(firstName || lastName) && (
                <p className="text-md px-8 font-semibold capitalize">
                  {`${firstName} ${lastName}`.trim()}
                </p>
              )}

              {status.length > 0 && <p>{status.join(", ")}</p>}
              {jobTitle && <p className="capitalize">{jobTitle}</p>}

              {email && (
                <div className="mt-6 w-full">
                  <Button asChild className="w-full">
                    <a href={`mailto:${email}`}>Contact</a>
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
};
