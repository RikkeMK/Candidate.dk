import mongoose, { model, Types, type InferSchemaType } from "mongoose";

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

// Infer TypeScript type for the schema
export type NotificationType = InferSchemaType<typeof notificationSchema> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<NotificationType>("Notification", notificationSchema);
