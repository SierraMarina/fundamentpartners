import type { CollectionConfig } from "payload";
import { authenticated, userDelete, userUpdate } from "@/access";
import { protectRoles } from "@/hooks";

export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "role"],
    group: "Algemeen",
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: userUpdate,
    delete: userDelete,
  },
  auth: true,
  fields: [
    {
      name: "role",
      label: "Rol",
      type: "select",
      defaultValue: "admin",
      options: [
        {
          label: "Ontwikkelaar",
          value: "developer",
        },
        {
          label: "Beheerder",
          value: "admin",
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [protectRoles],
  },
};
