import { Link } from "react-router";
import { useState } from "react";
import { EditButton } from "./EditButton";
import { ExternalLinks } from "./ExternalLinks";
import { AvatarWrapper } from "./AvatarWrapper";
import { AvatarImage } from "./AvatarImage";
import { CompanyImageWrapper } from "./CompanyImageWrapper";
import { CompanyImage } from "./CompanyImage";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import type { BenefitType } from "~/db/models/Benefit";
import type { SkillType } from "~/db/models/Skill";

interface CompanyDetailsProps {
  avatar: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  benefits?: BenefitType[];
  skills?: SkillType[];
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
  edit?: boolean;
  showContactPerson?: boolean;
  className?: string;
}

export const CompanyDetails: React.FC<CompanyDetailsProps> = ({
  avatar,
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
  edit = false,
  showContactPerson,
  className,
}) => {
  const [previewAvatar, setPreviewAvatar] = useState(avatar);

  return (
    <section className={className}>
      <Card className="relative pt-20">
        {/* Use the enhanced AvatarWrapper with direct to prop */}
        {edit ? (
          <Link to="edit/avatar">
            <AvatarWrapper edit={edit}>
              <AvatarImage avatar={previewAvatar} />
              {edit && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all hover:opacity-100">
                  <div className="bg-opacity-80 hover:bg-opacity-100 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-all">
                    <span className="text-black">Edit</span>
                  </div>
                </div>
              )}
            </AvatarWrapper>
          </Link>
        ) : (
          <AvatarWrapper edit={edit}>
            <AvatarImage avatar={previewAvatar} />
            {edit && (
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all hover:opacity-100">
                <div className="bg-opacity-80 hover:bg-opacity-100 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-all">
                  <span className="text-black">Edit</span>
                </div>
              </div>
            )}
          </AvatarWrapper>
        )}

        <CardContent className="flex flex-col items-center justify-center text-center">
          {companyName && (
            <h2 className="mt-4 text-xl font-bold">{companyName}</h2>
          )}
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

      {showContactPerson && (
        <Card className="relative my-4">
          <CardContent className="flex flex-col items-center py-4">
            {edit ? (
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
