import type { CollectionConfig } from "payload";
import { developer } from "@/access";

export const FormSubmissions: CollectionConfig = {
  slug: "form-submissions",
  labels: {
    singular: "Formulierinzending",
    plural: "Formulierinzendingen",
  },
  admin: {
    useAsTitle: "form",
    defaultColumns: ["form", "submittedAt", "updatedAt"],
    group: "Inhoud",
  },
  access: {
    create: () => true, // Allow public submissions
    read: developer,
    update: developer,
    delete: developer,
  },
  fields: [
    {
      name: "form",
      label: "Formulier",
      type: "relationship",
      relationTo: "forms",
      required: true,
    },
    {
      name: "submissionData",
      label: "Inzendgegevens",
      type: "json",
      required: true,
    },
    {
      name: "uploads",
      label: "Bestanden",
      type: "array",
      fields: [
        {
          name: "field",
          label: "Velnaam",
          type: "text",
          required: true,
        },
        {
          name: "files",
          label: "Bestanden",
          type: "relationship",
          relationTo: "media",
          hasMany: true,
          required: true,
        },
      ],
      admin: {
        initCollapsed: true,
      },
    },
    {
      name: "submittedAt",
      label: "Ingediend op",
      type: "date",
      admin: {
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
      hooks: {
        beforeValidate: [
          ({ value, operation }) => {
            if (operation === "create" && !value) {
              return new Date().toISOString();
            }
            return value;
          },
        ],
      },
    },
  ],
};
