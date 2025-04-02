import { useState } from "react";
import { PlusCircle, Trash2, Loader2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { CompanyImageWrapper } from "./CompanyImageWrapper";
import { CompanyImage } from "./CompanyImage";
import { EditButton } from "./EditButton";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

interface ContactPerson {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  avatar: string | null;
  isPrimary: boolean;
}

interface ContactPersonCardProps {
  contacts: ContactPerson[];
  edit?: boolean;
  isLoading?: boolean;
}

export const ContactPersonCard: React.FC<ContactPersonCardProps> = ({
  contacts,
  edit = false,
  isLoading = false,
}) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div
          className="relative rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700"
          role="alert"
        >
          <span className="block sm:inline">{errorMessage}</span>
          <span
            className="absolute top-0 right-0 bottom-0 px-4 py-3"
            onClick={() => setErrorMessage(null)}
          >
            <svg
              className="h-6 w-6 fill-current text-red-500"
              role="button"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
            >
              <title>Close</title>
              <path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" />
            </svg>
          </span>
        </div>
      )}

      {contacts.map((contact) => (
        <Card key={contact.id} className="relative">
          <CardContent className="flex flex-col items-center py-4">
            {edit ? (
              <CompanyImageWrapper edit={true}>
                <CompanyImage companyImage={contact.avatar || ""} />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all hover:opacity-100">
                  <EditButton
                    to={`edit/avatar/${contact.id}`}
                    title="Edit Profile image"
                    withBackground
                  />
                </div>
              </CompanyImageWrapper>
            ) : (
              <CompanyImageWrapper edit={false}>
                <CompanyImage companyImage={contact.avatar || ""} />
              </CompanyImageWrapper>
            )}

            <div className="mt-2 flex w-full flex-col items-center justify-center text-center text-sm">
              {edit ? (
                <div className="w-full space-y-3 px-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label
                        htmlFor={`firstName-${contact.id}`}
                        className="text-xs"
                      >
                        First Name
                      </Label>
                      <Input
                        id={`firstName-${contact.id}`}
                        defaultValue={contact.firstName}
                        className="h-8 text-sm"
                        disabled={isLoading}
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor={`lastName-${contact.id}`}
                        className="text-xs"
                      >
                        Last Name
                      </Label>
                      <Input
                        id={`lastName-${contact.id}`}
                        defaultValue={contact.lastName}
                        className="h-8 text-sm"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div>
                    <Label
                      htmlFor={`jobTitle-${contact.id}`}
                      className="text-xs"
                    >
                      Job Title
                    </Label>
                    <Input
                      id={`jobTitle-${contact.id}`}
                      defaultValue={contact.jobTitle}
                      className="h-8 text-sm"
                      disabled={isLoading}
                    />
                  </div>

                  <div>
                    <Label htmlFor={`email-${contact.id}`} className="text-xs">
                      Email
                    </Label>
                    <Input
                      id={`email-${contact.id}`}
                      defaultValue={contact.email}
                      type="email"
                      className="h-8 text-sm"
                      disabled={isLoading}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`primary-${contact.id}`}
                      checked={contact.isPrimary}
                      disabled={isLoading || contact.isPrimary}
                    />
                    <Label
                      htmlFor={`primary-${contact.id}`}
                      className="text-xs"
                    >
                      Primary Contact
                    </Label>
                  </div>
                </div>
              ) : (
                <>
                  {(contact.firstName || contact.lastName) && (
                    <p className="text-md px-8 font-semibold capitalize">
                      {`${contact.firstName} ${contact.lastName}`.trim()}
                    </p>
                  )}

                  {contact.jobTitle && (
                    <p className="capitalize">{contact.jobTitle}</p>
                  )}

                  {contact.email && (
                    <div className="mt-6 w-full px-4">
                      <Button asChild className="w-full">
                        <a href={`mailto:${contact.email}`}>Contact</a>
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
