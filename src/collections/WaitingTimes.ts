import type { CollectionConfig } from "payload";
import { admin } from "@/access";

export const WaitingTimes: CollectionConfig = {
  slug: "waiting-times",
  labels: {
    singular: "Wachttijd",
    plural: "Wachttijden",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name"],
    group: "Filteropties",
    description: "Wachttijden waarop behandelaren gefilterd kunnen worden",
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
      name: "numDays",
      label: "Aantal dagen",
      type: "number",
      required: true,
      admin: {
        description: "Aantal dagen wachttijd (bijv. 7 voor een week)",
      },
    },
  ],
};
