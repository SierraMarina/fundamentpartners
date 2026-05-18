import type { CollectionConfig } from "payload";
import { admin } from "@/access";

export const Treatments: CollectionConfig = {
  slug: "treatments",
  labels: {
    singular: "Behandeling",
    plural: "Behandelingen",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name"],
    group: "Filteropties",
    description: "Behandelgebieden waarop behandelaren gefilterd kunnen worden",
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
