import mongoose, { type InferSchemaType, model, Types } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const benefitsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      minLength: [4, "Title must be at least 4 characters long."],
      maxLength: [40, "Title is too long. Maximum allowed is 40 characters."],
    },
    icon: {
      type: String,
      enum: [
        "checkmark",
        "beverages",
        "gym",
        "events",
        "paid-holiday",
        "sick-pay",
        "remote",
        "pet-friendly",
        "pension",
        "education",
        "transportation",
        "food",
        "discounts",
      ],
      default: "checkmark",
    },
  },
  { timestamps: true },
);

// Define the base type without _id
type BenefitDoc = InferSchemaType<typeof benefitsSchema>;

// Create and export the types for this model
export type BenefitTypes = CreateModelTypes<BenefitDoc>;

// Export the specific types for different use cases
export type BenefitDB = BenefitTypes['DBType']; // For database operations
export type BenefitSerialized = BenefitTypes['SerializedType']; // For client-side data
export type BenefitPopulated = BenefitTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<BenefitDB>("Benefit", benefitsSchema);
