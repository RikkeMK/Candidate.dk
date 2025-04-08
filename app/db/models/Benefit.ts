import mongoose, { type InferSchemaType, model, Types } from "mongoose";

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

// Infer TypeScript type for the schema
export type BenefitType = InferSchemaType<typeof benefitsSchema> & {
  _id: Types.ObjectId;
};
export default model<BenefitType>("Benefit", benefitsSchema);
