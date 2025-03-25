import { EditButton } from "./EditButton";
import { ExternalLinks } from "./ExternalLinks";
import { AvatarWrapper } from "./AvatarWrapper";
import { AvatarImage } from "./AvatarImage";
import { CompanyImageWrapper } from "./CompanyImageWrapper";
import { CompanyImage } from "./CompanyImage";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface CompanyDetailsProps {
  avatar: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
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
  user?: any;
  profile?: any;
  benefits?: any;
  showContactPerson?: boolean;
  className?: string;
}

export const CompanyDetails: React.FC<CompanyDetailsProps> = ({
  avatar,
  firstName,
  lastName,
  jobTitle,
  phoneNumber,
  address,
  companyName,
  companyImage,
  companyWebsiteLink,
  email,
  status = [],
  externalLinks = [],
  edit = false,
  user,
  profile,
  showContactPerson,
  className,
}) => {
  const companyWebsiteLinks = companyWebsiteLink ? [companyWebsiteLink] : [];

  return (
    <section className={className}>
      <Card className="relative pt-20">
        {edit ? (
          <AvatarWrapper edit={true}>
            <AvatarImage avatar={companyImage} />
            <div className="absolute inset-0 flex justify-center items-center opacity-0 hover:opacity-100 bg-black bg-opacity-30 transition-all duration-500 rounded-full">
              <EditButton
                to="edit/companyImage"
                title="Edit company image"
                withBackground
              />
            </div>
          </AvatarWrapper>
        ) : (
          <AvatarWrapper edit={false}>
            <AvatarImage avatar={companyImage} />
          </AvatarWrapper>
        )}

        <CardContent className="flex items-center flex-col justify-center text-center">
          {companyName && (
            <h2 className="mt-4 text-xl font-bold">{companyName}</h2>
          )}

          {address?.city && address?.postalCode && address?.street && (
            <p className="text-sm mt-1 capitalize">
              {address.street}
              <br />
              {address.postalCode}
              {", "}
              {address.city}
            </p>
          )}

          <ExternalLinks links={companyWebsiteLinks} />
        </CardContent>
      </Card>

      {showContactPerson && (
        <Card className="relative my-4">
          <CardContent className="py-4 flex flex-col items-center">
            {edit === true ? (
              <CompanyImageWrapper edit={true}>
                <CompanyImage companyImage={avatar} />
                <div className="absolute inset-0 flex justify-center items-center opacity-0 hover:opacity-100 transition-all">
                  <EditButton
                    to="edit/avatar"
                    title="Edit Profile image"
                    withBackground
                  />
                </div>
              </CompanyImageWrapper>
            ) : (
              <CompanyImageWrapper edit={false}>
                <CompanyImage companyImage={avatar} />
              </CompanyImageWrapper>
            )}

            <div className="flex flex-col items-center justify-center text-center text-sm mt-2 w-full">
              {(firstName || lastName) && (
                <p className="text-md capitalize font-semibold px-8">
                  {`${firstName} ${lastName}`.trim()}
                </p>
              )}

              {status?.length > 0 && <p>{status.join(", ")}</p>}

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
