import type { CollectionConfig } from "payload";
import { admin } from "@/access";

export const Professions: CollectionConfig = {
  slug: "professions",
  labels: {
    singular: "Beroep",
    plural: "Beroepen",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name"],
    group: "Filteropties",
    description: "Beroepen van behandelaren",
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
