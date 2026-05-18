import type { CollectionConfig } from "payload";
import { admin } from "@/access";

export const FormsOfTherapyCategories: CollectionConfig = {
  slug: "forms-of-therapy-categories",
  labels: {
    singular: "Categorie vorm van therapie",
    plural: "Categorieën vormen van therapie",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name"],
    group: "Filteropties",
    description: "Categorieën voor vormen van therapie (o.a. online vs fysiek)",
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
