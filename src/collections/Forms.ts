import type { CollectionConfig } from "payload";
import { developer } from "@/access";
import { getLinkFields } from "@/utils";

export const Forms: CollectionConfig = {
  slug: "forms",
  labels: {
    singular: "Formulier",
    plural: "Formulieren",
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "updatedAt"],
    group: "Inhoud",
  },
  access: {
    create: developer,
    read: () => true,
    update: developer,
    delete: developer,
  },
  fields: [
    {
      name: "title",
      label: "Titel",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "description",
      label: "Omschrijving",
      type: "text",
      defaultValue: "",
      localized: true,
    },
    {
      name: "fields",
      label: "Invoervelden",
      type: "array",
      labels: {
        singular: "Veld",
        plural: "Velden",
      },
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: "name",
          label: "Naam van het veld",
          type: "text",
          defaultValue: "",
          localized: true,
        },
        {
          name: "type",
          label: "Type",
          type: "select",
          options: [
            {
              label: "Kies het type veld",
              value: "",
            },
            {
              label: "Tekst",
              value: "text",
            },
            {
              label: "Tekstgebied",
              value: "textarea",
            },
            {
              label: "E-mail",
              value: "email",
            },
            {
              label: "Telefoon",
              value: "tel",
            },
            {
              label: "Getal",
              value: "number",
            },
            {
              label: "Selectie (dropdown)",
              value: "select",
            },
            {
              label: "Checkbox",
              value: "checkbox",
            },
            {
              label: "Radio",
              value: "radio",
            },
            {
              label: "Datum",
              value: "date",
            },
            {
              label: "Tijd",
              value: "time",
            },
            {
              label: "Datum en tijd",
              value: "datetime-local",
            },
            {
              label: "Bestand",
              value: "file",
            },
            {
              label: "URL",
              value: "url",
            },
            {
              label: "Wachtwoord",
              value: "password",
            },
            {
              label: "Verborgen",
              value: "hidden",
            },
            {
              label: "Bereik",
              value: "range",
            },
            {
              label: "Kleur",
              value: "color",
            },
            {
              label: "Zoeken",
              value: "search",
            },
          ],
          defaultValue: "",
        },
        {
          name: "options",
          label: "Selectie-opties",
          type: "array",
          labels: {
            singular: "Optie",
            plural: "Opties",
          },
          admin: {
            initCollapsed: true,
            condition: (data, siblingData) => {
              const fieldType = siblingData?.type || data?.type;

              return fieldType === "select";
            },
          },
          fields: [
            {
              name: "value",
              label: "",
              type: "text",
              defaultValue: "",
              localized: true,
            },
          ],
        },
        {
          name: "multiSelect",
          label: "Meerdere opties selecteerbaar",
          type: "checkbox",
          defaultValue: false,
          admin: {
            condition: (data, siblingData) => {
              const fieldType = siblingData?.type || data?.type;
              return fieldType === "select";
            },
          },
        },
        {
          name: "maxNumFiles",
          label: "Maximaal aantal bestanden",
          type: "number",
          admin: {
            condition: (data, siblingData) => {
              const fieldType = siblingData?.type || data?.type;
              return fieldType === "file";
            },
          },
          defaultValue: 5,
          min: 1,
          max: 10,
        },
        {
          name: "maxMBs",
          label: "Maximale totale grootte (MB)",
          type: "number",
          admin: {
            condition: (data, siblingData) => {
              const fieldType = siblingData?.type || data?.type;
              return fieldType === "file";
            },
          },
          defaultValue: 25,
          min: 1,
          max: 100,
        },
        {
          name: "includeCheckboxLink",
          label: "Link bij checkbox toevoegen",
          type: "checkbox",
          defaultValue: false,
          admin: {
            condition: (data, siblingData) => {
              const fieldType = siblingData?.type || data?.type;
              return fieldType === "checkbox";
            },
          },
        },
        {
          name: "checkboxLink",
          label: "Checkbox-link",
          type: "group",
          admin: {
            condition: (data, siblingData) => {
              const fieldType = siblingData?.type || data?.type;
              return (
                fieldType === "checkbox" &&
                siblingData?.includeCheckboxLink === true
              );
            },
          },
          fields: [
            {
              name: "textWithLink",
              label: "Woord of tekst met link",
              type: "text",
              defaultValue: "",
              localized: true,
            },
            ...getLinkFields({ excludeTextField: true, excludePages: [] }),
          ],
        },
        {
          name: "required",
          label: "Veld is verplicht",
          type: "checkbox",
          defaultValue: false,
        },
      ],
    },
  ],
};
