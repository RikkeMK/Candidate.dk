import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes, Ref } from "~/lib/mongooseTypes";
import type { UserDB } from "./User";

export const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Please enter a title."],
    minLength: [2, "Title must be at least 2 characters long."],
    maxLength: [64, "Title must be at most 64 characters long."],
  },
  type: {
    type: String,
    enum: ["admin", "job-agent", "system"],
  },
  message: {
    type: String,
    required: true,
    minLength: [8, "Message must be at least 8 characters long."],
    maxLength: [512, "Message must be at most 512 characters long."],
  },
  link: {
    type: String,
    required: false,
    minLength: [5, "Link must be at least 5 characters long."],
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 60 * 24 * 60 * 60, // 60 days
    required: true,
  },
  expiresAt: {
    type: Date,
    default: () => Date.now() + 60 * 24 * 60 * 60 * 1000, // 60 days
    required: true,
  },
  recipients: [
    {
      _id: false,
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      isRead: {
        type: Number,
        default: 0,
      },
    },
  ],
});

notificationSchema.index({ "recipients.userId": 1 });

// Define the base type without populated references
type NotificationBase = Omit<InferSchemaType<typeof notificationSchema>, 'recipients'> & {
  recipients: Array<{
    userId: Types.ObjectId;
    isRead: number;
  }>;
};

// Define the populated version with references resolved
interface NotificationPopulated extends Omit<NotificationBase, 'recipients'> {
  recipients: Array<{
    userId: Ref<UserDB>;
    isRead: number;
  }>;
}

// Create and export the types for this model
export type NotificationTypes = CreateModelTypes<NotificationBase, NotificationPopulated>;

// Export the specific types for different use cases
export type NotificationDB = NotificationTypes['DBType']; // For database operations
export type NotificationSerialized = NotificationTypes['SerializedType']; // For client-side data
export type NotificationPopulatedDB = NotificationTypes['PopulatedType']; // For populated queries

// Export the model
export default model<NotificationDB>("Notification", notificationSchema);
