import { EditButton } from "./EditButton";

import { ExternalLinks } from "./ExternalLinks";
import { AvatarWrapper } from "./AvatarWrapper";
import { AvatarImage } from "./AvatarImage";
import { CompanyImageWrapper } from "./CompanyImageWrapper";
import { CompanyImage } from "./CompanyImage";

interface CompanyDetailsProps {
  avatar: string; // Replace 'string' with the appropriate type if needed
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
  user?: any; // Replace 'any' with the appropriate type if available
  profile?: any; // Replace 'any' with the appropriate type if available
  benefits?: any; // Replace 'any' with the appropriate type if available
  showContactPerson?: boolean;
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
}) => {
  const btnStyles =
    "bg-primary text-white hover:bg-primaryHover flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 transition duration-300 flex-row-reverse";

  return (
    <section>
      <div className="relative flex flex-col items-center rounded-2xl bg-secondary dark:bg-slate-900 dark:text-slate-200 p-6 pt-20 shadow-md">
        {edit ? (
          <>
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
          </>
        ) : (
          <AvatarWrapper edit={false}>
            <AvatarImage avatar={companyImage} />
          </AvatarWrapper>
        )}

        <div className="flex items-center flex-col justify-center text-center">
          {companyName && (
            <h2 className="mt-4 text-xl font-bold">{companyName}</h2>
          )}

          {address &&
            address?.city &&
            address?.postalCode &&
            address?.street && (
              <p className="text-sm mt-1 capitalize">
                {address?.street}
                <br />
                {address?.postalCode}
                {", "}
                {address?.city}
              </p>
            )}

          {companyWebsiteLink && <ExternalLinks links={[companyWebsiteLink]} />}
        </div>
      </div>

      {showContactPerson && (
        <div className="relative flex flex-col items-center rounded-2xl bg-secondary dark:bg-slate-900 dark:text-slate-100 py-4 px-6 my-4 transition-all duration-200 shadow-md">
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
                <a href="mailto:test@test.dk" className={btnStyles}>
                  Contact
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
