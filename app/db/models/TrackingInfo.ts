import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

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

export type TrackingInfoType = ModelType<typeof trackingInfoSchema>;
// Export the model
export default model<TrackingInfoType>("TrackingInfo", trackingInfoSchema);
