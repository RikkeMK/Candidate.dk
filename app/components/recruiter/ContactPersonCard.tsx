import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { EditButton } from "./EditButton";
import { objectIdToString } from "~/lib/objectId";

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
  recruiterId?: string;
  isLoading?: boolean;
}

export const ContactPersonCard: React.FC<ContactPersonCardProps> = ({
  contacts,
  edit,
  recruiterId,
  // isLoading,
}) => {
  return (
    <div className="space-y-4">
      {contacts.length > 0 ? (
        contacts.map((contact) => (
          <Card key={objectIdToString(contact.id)} className="relative">
            <CardContent className="flex flex-col items-center py-4">
              {edit && (
                <EditButton
                  to={`/recruiter/${recruiterId}/edit/contactperson`}
                  title="Edit Contact Person Details"
                  withBackground
                />
              )}
              <div className="mt-2 flex w-full flex-col items-center justify-center text-center text-sm">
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
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center py-4">
            <p className="text-muted-foreground mb-4 text-sm">
              No contact persons
            </p>
            <EditButton
              to={`/recruiter/${recruiterId}/edit/contactperson`}
              title="Add Contact Person"
              withBackground
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
