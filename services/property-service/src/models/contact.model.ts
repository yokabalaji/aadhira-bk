import { Document, model, Schema } from "mongoose";

export interface IContact extends Document {
  user_id: string;
  property_id: Schema.Types.ObjectId;
  createdAt: Date;
  isActive: boolean;
}

var contactSchema = new Schema<IContact>({
  user_id: {
    type: String,
    required: true,
    index: true,
  },
  property_id: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: "Property",
  },
  isActive: {
    type: Boolean,
    required: true,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Export the model
export const Contact = model<IContact>("Contact", contactSchema);
