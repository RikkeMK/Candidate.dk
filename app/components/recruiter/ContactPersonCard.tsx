import { Card, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { EditButton } from "./EditButton";
import { objectIdToString } from "~/lib/objectId";
import { Phone } from "lucide-react"; // Import phone icon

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
  phoneNumber?: string; // Add phoneNumber prop
}

export const ContactPersonCard: React.FC<ContactPersonCardProps> = ({
  contacts,
  edit,
  recruiterId,
  phoneNumber, // Add phoneNumber to the destructured props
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
                  title="Edit Contact Information"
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

                {/* Display phone number if available */}
                {phoneNumber && (
                  <div className="text-foreground/75 hover:text-foreground mt-2 flex items-center justify-center">
                    <Phone className="mr-2 h-4 w-4" />
                    <a href={`tel:${phoneNumber}`} className="hover:underline">
                      <b>{phoneNumber}</b>
                    </a>
                  </div>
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
