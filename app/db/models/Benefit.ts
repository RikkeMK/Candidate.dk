import mongoose, { model} from "mongoose";
import type { ModelType } from "~/db/types";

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

export type BenefitType = ModelType<typeof benefitsSchema>;
export default model<BenefitType>("Benefit", benefitsSchema);
