import { Document, model, Schema } from "mongoose";
import bcrypt from "bcrypt";

export interface IAdmin extends Document {
  name: string;
  email: string;
  mobile: string;
  password: string;
  wallet: Number;
  role: Schema.Types.ObjectId;
  is_super_admin: boolean;
  status: "active" | "inactive";
}

var adminSchema = new Schema<IAdmin>({
  name: {
    type: String,
    required: true,
    unique: true,
    index: true,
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
  wallet: {
    type: Number,
    default: 0,
  },
  role: { type: Schema.Types.ObjectId, ref: "Role", required: true },
  is_super_admin: {
    type: Boolean,
    required: true,
    default: false,
  },
  status: {
    type: String,
    default: "active",
    enum: ["active", "inactive"],
  },
});

adminSchema.pre<IAdmin>("save", async function (next: Function): Promise<void> {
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
export const Admin = model<IAdmin>("Admin", adminSchema);
