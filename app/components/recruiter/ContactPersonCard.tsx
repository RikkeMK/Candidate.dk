"use client";

import type React from "react";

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
  onAddContact: () => void;
  onRemoveContact: (
    id: string,
  ) => Promise<{ success: boolean; error?: string }>;
  onUpdateContact: (
    id: string,
    field: string,
    value: string | boolean,
  ) => Promise<{ success: boolean; error?: string }>;
  edit?: boolean;
  isLoading?: boolean;
}

export const ContactPersonCard: React.FC<ContactPersonCardProps> = ({
  contacts,
  onAddContact,
  onRemoveContact,
  onUpdateContact,
  edit = false,
  isLoading = false,
}) => {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleUpdateContact = async (
    id: string,
    field: string,
    value: string | boolean,
  ) => {
    setUpdatingId(id);
    setErrorMessage(null);
    try {
      const result = await onUpdateContact(id, field, value);
      if (!result.success) {
        setErrorMessage(result.error || "Failed to update contact");
      }
    } catch (error) {
      setErrorMessage(
        (error as Error).message || "An unexpected error occurred",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemoveContact = async (id: string) => {
    setRemovingId(id);
    setErrorMessage(null);
    try {
      const result = await onRemoveContact(id);
      if (!result.success) {
        setErrorMessage(result.error || "Failed to remove contact");
      }
    } catch (error) {
      setErrorMessage(
        (error as Error).message || "An unexpected error occurred",
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <span className="block sm:inline">{errorMessage}</span>
          <span
            className="absolute top-0 bottom-0 right-0 px-4 py-3"
            onClick={() => setErrorMessage(null)}
          >
            <svg
              className="fill-current h-6 w-6 text-red-500"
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
          <CardContent className="py-4 flex flex-col items-center">
            {edit ? (
              <CompanyImageWrapper edit={true}>
                <CompanyImage companyImage={contact.avatar || ""} />
                <div className="absolute inset-0 flex justify-center items-center opacity-0 hover:opacity-100 transition-all">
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

            <div className="flex flex-col items-center justify-center text-center text-sm mt-2 w-full">
              {edit ? (
                <div className="space-y-3 w-full px-4">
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
                        value={contact.firstName}
                        onChange={(e) =>
                          handleUpdateContact(
                            contact.id,
                            "firstName",
                            e.target.value,
                          )
                        }
                        className="h-8 text-sm"
                        disabled={updatingId === contact.id || isLoading}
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
                        value={contact.lastName}
                        onChange={(e) =>
                          handleUpdateContact(
                            contact.id,
                            "lastName",
                            e.target.value,
                          )
                        }
                        className="h-8 text-sm"
                        disabled={updatingId === contact.id || isLoading}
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
                      value={contact.jobTitle}
                      onChange={(e) =>
                        handleUpdateContact(
                          contact.id,
                          "jobTitle",
                          e.target.value,
                        )
                      }
                      className="h-8 text-sm"
                      disabled={updatingId === contact.id || isLoading}
                    />
                  </div>

                  <div>
                    <Label htmlFor={`email-${contact.id}`} className="text-xs">
                      Email
                    </Label>
                    <Input
                      id={`email-${contact.id}`}
                      value={contact.email}
                      type="email"
                      onChange={(e) =>
                        handleUpdateContact(contact.id, "email", e.target.value)
                      }
                      className="h-8 text-sm"
                      disabled={updatingId === contact.id || isLoading}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`primary-${contact.id}`}
                      checked={contact.isPrimary}
                      onChange={(e) =>
                        handleUpdateContact(
                          contact.id,
                          "isPrimary",
                          e.target.checked,
                        )
                      }
                      disabled={
                        updatingId === contact.id ||
                        isLoading ||
                        contact.isPrimary
                      }
                    />
                    <Label
                      htmlFor={`primary-${contact.id}`}
                      className="text-xs"
                    >
                      Primary Contact
                    </Label>
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => handleRemoveContact(contact.id)}
                    disabled={
                      contacts.length <= 1 ||
                      removingId === contact.id ||
                      isLoading
                    }
                  >
                    {removingId === contact.id ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4 mr-2" />
                    )}
                    Remove Contact
                  </Button>
                </div>
              ) : (
                <>
                  {(contact.firstName || contact.lastName) && (
                    <p className="text-md capitalize font-semibold px-8">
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

      {edit && (
        <Button
          variant="outline"
          className="w-full flex items-center justify-center gap-2"
          onClick={onAddContact}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <PlusCircle className="h-4 w-4" />
          )}
          Add Contact Person
        </Button>
      )}
    </div>
  );
};
