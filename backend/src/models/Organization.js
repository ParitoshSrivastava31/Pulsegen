import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    settings: {
      defaultVisibility: {
        type: String,
        enum: ["private", "organization"],
        default: "private"
      },
      maxVideoSizeMb: {
        type: Number,
        default: 200
      },
      requireAssignmentsForViewers: {
        type: Boolean,
        default: true
      },
      reviewNotesEnabled: {
        type: Boolean,
        default: true
      }
    }
  },
  { timestamps: true }
);

export const Organization = mongoose.model("Organization", organizationSchema);
