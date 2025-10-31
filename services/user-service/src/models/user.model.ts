import { Document, model, Schema } from "mongoose";
import bcrypt from "bcrypt";
export interface IUser extends Document {
  name: string;
  email: string;
  mobile: string;
  password: string;
  wallet: number;
  otp?: string;
  sender_id?: string;
  sender_mobile?: string;
  expires_at?: Date;
  address: string;
  admin_id: string;
  gender: "male" | "female" | "other";
  status: "active" | "inactive" | "deleted";
  image?: string;
}

var userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    mobile: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    otp: {
      type: String,
      required: false,
      default: null,
    },
    expires_at: {
      type: Date,
      default: null,
    },
    wallet: {
      type: Number,
      required: true,
      default: 0,
    },
    gender: {
      type: String,
      required: true,
      enum: ["male", "female", "other"],
    },
    address: {
      type: String,
      required: false,
    },
    sender_id: { type: String, required: false },
    sender_mobile: { type: String, required: false },
    admin_id: {
      type: String,
      required: true,
      default: "6762b95103e1a4d0c20dae5f",
    },
    status: {
      type: String,
      required: true,
      enum: ["active", "inactive", "deleted"],
      default: "active",
    },
    image: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre<IUser>("save", async function (next: Function): Promise<void> {
  if (!this.isModified("password")) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    return next(error);
  }
});
//Export the model
export const User = model<IUser>("User", userSchema);
