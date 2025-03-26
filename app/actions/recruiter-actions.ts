import Recruiter from "../db/models/Recruiter";
import { v4 as uuidv4 } from "uuid";

interface ContactPerson {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  avatar: string | null;
  isPrimary: boolean;
}

export async function addContactPerson(
  recruiterId: string,
  contactData: Omit<ContactPerson, "id">,
) {
  try {
    const newContact = {
      ...contactData,
      id: uuidv4(),
    };

    // If this is the first contact, make it primary
    const recruiter = await Recruiter.findById(recruiterId);
    if (!recruiter) {
      throw new Error("Recruiter not found");
    }

    const isPrimary =
      recruiter.contactPersons.length === 0 ? true : contactData.isPrimary;

    // If this contact is primary, update all others to not be primary
    if (isPrimary) {
      await Recruiter.updateOne(
        { _id: recruiterId },
        { $set: { "contactPersons.$[].isPrimary": false } },
      );
    }

    // Add the new contact
    await Recruiter.updateOne(
      { _id: recruiterId },
      { $push: { contactPersons: { ...newContact, isPrimary } } },
    );

    return { success: true, contactId: newContact.id };
  } catch (error) {
    console.error("Error adding contact person:", error);
    return { success: false, error: (error as Error).message };
  }
}

export async function updateContactPerson(
  recruiterId: string,
  contactId: string,
  field: string,
  value: string | boolean,
) {
  try {
    // If updating isPrimary to true, set all others to false first
    if (field === "isPrimary" && value === true) {
      await Recruiter.updateOne(
        { _id: recruiterId },
        { $set: { "contactPersons.$[].isPrimary": false } },
      );
    }

    // Update the specific field for the specific contact
    await Recruiter.updateOne(
      { _id: recruiterId, "contactPersons.id": contactId },
      { $set: { [`contactPersons.$.${field}`]: value } },
    );

    return { success: true };
  } catch (error) {
    console.error("Error updating contact person:", error);
    return { success: false, error: (error as Error).message };
  }
}

export async function removeContactPerson(
  recruiterId: string,
  contactId: string,
) {
  try {
    // Check if this is the primary contact
    const recruiter = await Recruiter.findById(recruiterId);
    if (!recruiter) {
      throw new Error("Recruiter not found");
    }

    // Don't allow removing if it's the only contact
    if (recruiter.contactPersons.length <= 1) {
      throw new Error("Cannot remove the only contact person");
    }

    const removedContact = recruiter.contactPersons.find(
      (c) => c.id === contactId,
    );
    const isPrimary = removedContact?.isPrimary;

    // Remove the contact
    await Recruiter.updateOne(
      { _id: recruiterId },
      { $pull: { contactPersons: { id: contactId } } },
    );

    // If the removed contact was primary, make the first remaining contact primary
    if (isPrimary) {
      const updatedRecruiter = await Recruiter.findById(recruiterId);
      if (updatedRecruiter && updatedRecruiter.contactPersons.length > 0) {
        await Recruiter.updateOne(
          {
            _id: recruiterId,
            "contactPersons.id": updatedRecruiter.contactPersons[0].id,
          },
          { $set: { "contactPersons.$.isPrimary": true } },
        );
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Error removing contact person:", error);
    return { success: false, error: (error as Error).message };
  }
}

export async function getRecruiterProfile(userId: string) {
  try {
    const recruiter = await Recruiter.findOne({ userId }).lean();
    if (!recruiter) {
      throw new Error("Recruiter profile not found");
    }

    return { success: true, profile: recruiter };
  } catch (error) {
    console.error("Error fetching recruiter profile:", error);
    return { success: false, error: (error as Error).message };
  }
}
