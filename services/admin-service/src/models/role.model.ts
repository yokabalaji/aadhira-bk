import { Document, model, Schema } from "mongoose";
import { z } from "zod";

export interface IRole extends Document {
  name: string;
  pages: Array<string>;
  privileges: Array<string>;
}

export interface RoleDto extends Document {
  name: string;
  pages: Array<string>;
  privileges: Array<string>;
}

export const roleValidationSchema = z.object({
  name: z.string().min(2, "Name is required"),
  pages: z.array(z.string()).min(1, "Kindly choose the pages"),
});

export const Role = model<IRole>(
  "Role",
  new Schema(
    {
      name: { type: String, required: true },
      pages: [
        {
          type: String,
          required: true,
          enum: [
            "dashboard",
            "fund-request",
            "transactions",
            "users",
            "admin-users",
            "commission",
            "admin-roles",
            "reports",
            "property",
            "job",
            "network-management",
            "operators",
            "active-network",
          ],
        },
      ],
      privileges: [
        {
          type: String,
          enum: [
            "fund-request-create",
            "fund-request-update",
            "users-create",
            "users-update",
            "users-delete",
            "admin-users-create",
            "admin-users-update",
            "admin-users-delete",
            "admin-roles-update",
            "admin-roles-create",
            "admin-roles-delete",
            "property-create",
            "property-update",
            "property-delete",
            "job-create",
            "job-update",
            "job-delete",
            "commission-create",
            "commission-update",
            "commission-delete",
            "operators-create",
            "operators-update",
            "operators-delete",
            "analytics",
            "wallet",
          ],
          required: true,
        },
      ],
    },
    { timestamps: true }
  )
);
