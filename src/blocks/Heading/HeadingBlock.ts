import type { Block } from "payload";
import { getBlockSettingsFields, getPaddingFields } from "@/utils";

export const HeadingBlock: Block = {
  slug: "heading-block",
  labels: {
    singular: "Heading",
    plural: "Heading blocks",
  },
  interfaceName: "HeadingBlock",
  fields: [
    {
      name: "icon",
      label: "Icoon",
      type: "upload",
      relationTo: "media",
      required: false,
    },
    {
      name: "text",
      label: "Tekst",
      type: "textarea",
      defaultValue: "",
      localized: true,
      required: true,
    },
    {
      name: "tagName",
      label: "Tekstgrootte",
      type: "select",
      options: [
        {
          label: "H1",
          value: "h1",
        },
        {
          label: "H2",
          value: "h2",
        },
        {
          label: "H3",
          value: "h3",
        },
        {
          label: "H4",
          value: "h4",
        },
        {
          label: "H5",
          value: "h5",
        },
        {
          label: "H6",
          value: "h6",
        },
      ],
      defaultValue: "h1",
      required: true,
    },
    {
      name: "centered",
      label: "Gecentreerd",
      type: "checkbox",
      defaultValue: false,
    },
    ...getPaddingFields(),
    ...getBlockSettingsFields(),
  ],
};
