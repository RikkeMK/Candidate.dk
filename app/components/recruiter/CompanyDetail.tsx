import { Form } from "react-router";
import { useState } from "react";
import { EditButton } from "./EditButton";
import { ExternalLinks } from "./ExternalLinks";
import { AvatarWrapper } from "./AvatarWrapper";
import { AvatarImage } from "./AvatarImage";
import { CompanyImageWrapper } from "./CompanyImageWrapper";
import { CompanyImage } from "./CompanyImage";
import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";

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
  showContactPerson?: boolean;
  className?: string;
}

export const CompanyDetails: React.FC<CompanyDetailsProps> = ({
  avatar,
  firstName,
  lastName,
  jobTitle,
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
  const [hovering, setHovering] = useState(false);

  // Update preview when a file is selected
  const handlePreview = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const imageUrl = URL.createObjectURL(file);
      setPreviewAvatar(imageUrl);
    }
  };

  return (
    <section className={className}>
      <Card className="relative pt-20">
        <AvatarWrapper edit={edit}>
          <Form method="post" encType="multipart/form-data">
            <label
              htmlFor="avatar-upload"
              className="cursor-pointer"
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
            >
              <AvatarImage avatar={previewAvatar} />
              <input
                type="file"
                id="avatar-upload"
                name="avatar"
                className="hidden"
                accept="image/*"
                onChange={handlePreview} // Preview image before upload
              />
              {edit && (
                <div
                  className={`bg-opacity-30 absolute inset-0 flex items-center justify-center rounded-full bg-black transition-opacity duration-300 ${hovering ? "opacity-100" : "opacity-0"}`}
                >
                  <span className="text-white">Change Image</span>
                </div>
              )}
            </label>
            {edit && (
              <button
                type="submit"
                className="mt-2 rounded bg-blue-500 p-2 text-white"
              >
                Upload
              </button>
            )}
          </Form>
        </AvatarWrapper>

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
                    to="edit/avatar"
                    title="Edit Profile Image"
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
