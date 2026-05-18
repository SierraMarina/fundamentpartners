import type { CollectionConfig } from "payload";
import { admin } from "@/access";

export const Languages: CollectionConfig = {
  slug: "languages",
  labels: {
    singular: "Taal",
    plural: "Talen",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name"],
    group: "Filteropties",
    description: "Talen waarop behandelaren gefilterd kunnen worden",
  },
  access: {
    create: admin,
    read: () => true,
    update: admin,
    delete: admin,
  },
  fields: [
    {
      name: "name",
      label: "Naam",
      type: "text",
      required: true,
      unique: true,
      defaultValue: "",
      localized: true,
    },
  ],
};
