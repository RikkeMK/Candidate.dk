import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const trackingInfoSchema = new mongoose.Schema({
  activeUsers: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        timestamps: true,
      },
      userRole: {
        type: String,
        enum: ["candidate", "recruiter", "admin"],
      },
      date: {
        type: Date,
      },
    },
  ],
  eventType: {
    type: String,
    enum: ["PageView", "Login", "Signup", "Click"],
  },
  pageViews: [
    {
      view: {
        type: Number,
        default: 0,
      },
      timeSpendOnPage: {
        type: Number,
        default: 0,
      },
      date: {
        type: Date,
      },
    },
  ],
  referrer: [
    {
      referrer: {
        type: String,
      },
      date: {
        type: Date,
      },
      landingPage: {
        type: String,
      },
    },
  ],
  device: [
    {
      date: {
        type: Date,
      },
      browser: {
        type: String,
      },
      devicePixelRatio: {
        type: Number,
      },
      language: {
        type: String,
      },
      platform: {
        type: String,
      },
      osVersion: {
        type: String,
      },
      viewport: {
        //screenSize
        type: String,
      },
    },
  ],
  uniquePageViews: [
    {
      view: {
        type: Number,
        default: 0,
      },
      userID: {
        type: String,
      },
      date: {
        type: Date,
      },
    },
  ],
  viewedPages: [
    {
      view: {
        type: Number,
        default: 0,
      },
      path: {
        type: String,
        required: true,
      },
      title: {
        type: String,
        required: true,
      },
      date: {
        type: Date,
      },
    },
  ],
  newAccounts: [
    {
      type: Number,
      default: 0,
      timestamps: true,
    },
  ],
});

// Define the base type without _id
type TrackingInfoDoc = InferSchemaType<typeof trackingInfoSchema>;

// Create and export the types for this model
export type TrackingInfoTypes = CreateModelTypes<TrackingInfoDoc>;

// Export the specific types for different use cases
export type TrackingInfoDB = TrackingInfoTypes['DBType']; // For database operations
export type TrackingInfoSerialized = TrackingInfoTypes['SerializedType']; // For client-side data
export type TrackingInfoPopulated = TrackingInfoTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<TrackingInfoDB>("TrackingInfo", trackingInfoSchema);
