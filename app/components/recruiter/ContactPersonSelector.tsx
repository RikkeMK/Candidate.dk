"use client";

import type React from "react";

import { useState } from "react";
import { PlusCircle, Trash2, Search } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { CompanyImageWrapper } from "./CompanyImageWrapper";
import { CompanyImage } from "./CompanyImage";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string | null;
}

interface ContactPerson {
  userId: string;
  user: User;
  jobTitle: string;
  isPrimary: boolean;
}

interface ContactPersonSelectorProps {
  contacts: ContactPerson[];
  onAddContact: (userId: string, jobTitle: string) => void;
  onRemoveContact: (userId: string) => void;
  onUpdateContact: (
    userId: string,
    field: string,
    value: string | boolean,
  ) => void;
  availableUsers: User[];
  edit?: boolean;
}

export const ContactPersonSelector: React.FC<ContactPersonSelectorProps> = ({
  contacts,
  onAddContact,
  onRemoveContact,
  onUpdateContact,
  availableUsers,
  edit = false,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [newJobTitle, setNewJobTitle] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredUsers = availableUsers.filter(
    (user) =>
      !contacts.some((contact) => contact.userId === user._id) &&
      (user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  const handleAddContact = () => {
    if (selectedUserId) {
      onAddContact(selectedUserId, newJobTitle);
      setSelectedUserId("");
      setNewJobTitle("");
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      {contacts.map((contact) => (
        <Card key={contact.userId} className="relative">
          <CardContent className="py-4 flex flex-col items-center">
            <CompanyImageWrapper edit={false}>
              <CompanyImage companyImage={contact.user.avatar || ""} />
            </CompanyImageWrapper>

            <div className="flex flex-col items-center justify-center text-center text-sm mt-2 w-full">
              {edit ? (
                <div className="space-y-3 w-full px-4">
                  <p className="font-semibold">{`${contact.user.firstName} ${contact.user.lastName}`}</p>

                  <div>
                    <Label
                      htmlFor={`jobTitle-${contact.userId}`}
                      className="text-xs"
                    >
                      Job Title
                    </Label>
                    <Input
                      id={`jobTitle-${contact.userId}`}
                      value={contact.jobTitle}
                      onChange={(e) =>
                        onUpdateContact(
                          contact.userId,
                          "jobTitle",
                          e.target.value,
                        )
                      }
                      className="h-8 text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`primary-${contact.userId}`}
                      checked={contact.isPrimary}
                      onChange={(e) =>
                        onUpdateContact(
                          contact.userId,
                          "isPrimary",
                          e.target.checked,
                        )
                      }
                    />
                    <Label
                      htmlFor={`primary-${contact.userId}`}
                      className="text-xs"
                    >
                      Primary Contact
                    </Label>
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => onRemoveContact(contact.userId)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove Contact
                  </Button>
                </div>
              ) : (
                <>
                  <p className="text-md capitalize font-semibold px-8">
                    {`${contact.user.firstName} ${contact.user.lastName}`}
                  </p>

                  {contact.jobTitle && (
                    <p className="capitalize">{contact.jobTitle}</p>
                  )}

                  <div className="mt-6 w-full px-4">
                    <Button asChild className="w-full">
                      <a href={`mailto:${contact.user.email}`}>Contact</a>
                    </Button>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      {edit && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="w-full flex items-center justify-center gap-2"
            >
              <PlusCircle className="h-4 w-4" />
              Add Contact Person
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Contact Person</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="search-user">Search User</Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search-user"
                    placeholder="Search by name or email"
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="select-user">Select User</Label>
                <Select
                  value={selectedUserId}
                  onValueChange={setSelectedUserId}
                >
                  <SelectTrigger id="select-user">
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredUsers.map((user) => (
                      <SelectItem key={user._id} value={user._id}>
                        {`${user.firstName} ${user.lastName} (${user.email})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="job-title">Job Title</Label>
                <Input
                  id="job-title"
                  placeholder="Enter job title"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                />
              </div>

              <Button
                onClick={handleAddContact}
                disabled={!selectedUserId}
                className="w-full"
              >
                Add Contact
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
