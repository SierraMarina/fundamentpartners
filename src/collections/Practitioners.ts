import type { CollectionConfig } from "payload";
import { admin } from "@/access";
import { RichTextField } from "@/fields";

export const Practitioners: CollectionConfig = {
  slug: "practitioners",
  labels: {
    singular: "Behandelaar",
    plural: "Behandelaren",
  },
  admin: {
    useAsTitle: "lastName",
    defaultColumns: ["firstName", "lastName", "profession", "city"],
    group: "Inhoud",
    description: "Register van behandelaren",
  },
  access: {
    create: admin,
    read: () => true,
    update: admin,
    delete: admin,
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "firstName",
          label: "Voornaam",
          type: "text",
          required: true,
        },
        {
          name: "middleName",
          label: "Tussenvoegsel",
          type: "text",
        },
        {
          name: "lastName",
          label: "Achternaam",
          type: "text",
          required: true,
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "email",
          label: "E-mail",
          type: "text",
        },
        {
          name: "phoneNumber",
          label: "Telefoonnummer",
          type: "text",
        },
        {
          name: "picture",
          label: "Foto",
          type: "upload",
          relationTo: "media",
          admin: {
            description: "Profielfoto van de behandelaar",
          },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "profession",
          label: "Beroep",
          type: "relationship",
          relationTo: "professions",
        },
        {
          name: "company",
          label: "Bedrijf",
          type: "text",
        },
        {
          name: "website",
          label: "Website",
          type: "text",
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "birthDate",
          label: "Geboortedatum",
          type: "date",
        },
        {
          name: "gender",
          label: "Geslacht",
          type: "select",
          options: [
            { label: "Man", value: "male" },
            { label: "Vrouw", value: "female" },
            { label: "Non-binair", value: "non-binary" },
            { label: "Zeg ik liever niet", value: "prefer-not-to-say" },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "streetName",
          label: "Straatnaam",
          type: "text",
        },
        {
          name: "houseNumber",
          label: "Huisnummer",
          type: "text",
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "postalCode",
          label: "Postcode",
          type: "text",
        },
        {
          name: "city",
          label: "Plaats",
          type: "text",
        },
      ],
    },
    {
      name: "formsOfTherapy",
      label: "Vormen van therapie",
      type: "relationship",
      relationTo: "forms-of-therapy",
      hasMany: true,
    },
    {
      name: "languages",
      label: "Talen",
      type: "relationship",
      relationTo: "languages",
      hasMany: true,
    },
    {
      name: "treatments",
      label: "Behandelingen",
      type: "relationship",
      relationTo: "treatments",
      hasMany: true,
    },
    RichTextField({
      name: "profileText",
      label: "Profieltekst",
    }),
    {
      type: "row",
      fields: [
        {
          name: "waitingTime",
          label: "Wachttijd (aantal dagen)",
          type: "number",
          admin: {
            description: "Maximale wachttijd in dagen (bijv. 7 voor een week)",
          },
        },
        {
          name: "cv",
          label: "CV",
          type: "upload",
          relationTo: "media",
          admin: {
            description: "Upload een CV-document (bijv. PDF)",
          },
        },
      ],
    },
  ],
};
