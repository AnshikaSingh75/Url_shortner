import mongoose from "mongoose";

const urlSchema = new mongoose.Schema(
  {
    originalUrl: {
      type: String,
      required: [true, "Original URL is required"],
      trim: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    clickCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // null means the link never expires
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Virtual: derived on read, never stored in the DB
urlSchema.virtual("isExpired").get(function () {
  return this.expiresAt !== null && new Date() > this.expiresAt;
});

export default mongoose.model("Url", urlSchema);
