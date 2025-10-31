import { Document, model, Schema, Types } from "mongoose";

export interface IFeature {
  key?: number;
  title: string;
  value: string | number;
}

export interface IImage {
  image_url: string;
  isMain: number;
}

export interface ILease {
  duration: number;
  period: string;
}

interface ICustomerDetails {
  customer_name: string;
  contact_number: number;
}

interface IAreaDetails {
  total_area: string;
  build_area: string;
  unit: string;
}

export interface IProperty extends Document {
  user_id: Types.ObjectId;
  title: string;
  description: string;
  price: number;
  address: string;
  district: String;
  landmark?: String;
  state: String;
  images: IImage[];
  available: boolean;
  lookingTo: "rent" | "lease";
  postBy: "owner" | "agent";
  category: "residential" | "commercial";
  propertyType: "apartment" | "house" | "villa" | "office" | "shop" | "warehouse";
  floors?: number;
  features: IFeature[];
  total_area: string;
  build_area: string;
  maintenance_charge?: number;
  facing: string;
  customer_details: ICustomerDetails;
  lease_duration?: ILease;
  area_details: IAreaDetails;
  status: "in_review" | "rejected" | "posted";
  createdAt?: Date;
  updatedAt?: Date;
}

const FeatureSchema = new Schema(
  {
    key: { type: Number },
    title: { type: String, required: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const imageSchema = new Schema(
  {
    image_url: { type: String, required: true },
    isMain: { type: Number, enum: [0, 1], default: 0 },
  },
  { _id: false }
);

var propertySchema = new Schema<IProperty>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    district: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    landmark: {
      type: String,
    },
    images: {
      type: [imageSchema],
      default: [],
      required: true,
    },
    available: {
      type: Boolean,
      required: true,
      default: true,
    },
    lookingTo: {
      type: String,
      required: true,
      enum: ["rent", "lease"],
    },
    lease_duration: {
      duration: {
        type: Number,
      },
      period: {
        type: String,
        enum: ["month", "year"],
      },
    },
    postBy: {
      type: String,
      required: true,
      enum: ["owner", "agent"],
    },
    category: {
      type: String,
      required: true,
      enum: ["residential", "commercial"],
    },
    propertyType: {
      type: String,
      required: true,
      enum: ["apartment", "house", "villa", "office", "shop", "warehouse"],
    },
    floors: {
      type: Number,
    },
    features: {
      type: [FeatureSchema],
      default: [],
    },
    maintenance_charge: {
      type: Number,
    },
    facing: {
      type: String,
      required: true,
    },
    customer_details: {
      customer_name: {
        type: String,
        required: true,
      },
      contact_number: {
        type: Number,
        required: true,
      },
    },
    area_details: {
      total_area: {
        type: Number,
        required: true,
      },
      build_area: {
        type: Number,
        required: true,
      },
      unit: {
        type: String,
        required: true,
      },
    },
    status: {
      type: String,
      enum: ["in_review", "rejected", "posted"],
      default: "in_review",
      required: true,
    },
  },
  { timestamps: true }
);

// Export the model
export const Property = model<IProperty>("Property", propertySchema);
