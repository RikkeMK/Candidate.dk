import mongoose from "mongoose";

export const languagesSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  _id: {
    type: String,
    required: true,
  },
});

export default mongoose.model("Language", languagesSchema);
