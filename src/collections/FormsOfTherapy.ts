import type { CollectionConfig } from "payload";
import { admin } from "@/access";

export const FormsOfTherapy: CollectionConfig = {
  slug: "forms-of-therapy",
  labels: {
    singular: "Vorm van therapie",
    plural: "Vormen van therapie",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name"],
    group: "Filteropties",
    description:
      "Vormen van therapie waarop behandelaren gefilterd kunnen worden",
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
    {
      name: "category",
      label: "Categorie",
      type: "relationship",
      relationTo: "forms-of-therapy-categories",
      required: true,
    },
  ],
};
