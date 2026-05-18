import type { Block } from "payload";
import { RichTextField } from "@/fields/RichTextField";
import {
  getBlockSettingsFields,
  getButtonLinkFields,
  getHeadingFields,
  getPaddingFields,
} from "@/utils";

export const TextBlock: Block = {
  slug: "text-block",
  labels: {
    singular: "Text",
    plural: "Text blocks",
  },
  interfaceName: "TextBlock",
  fields: [
    ...getHeadingFields({
      fieldName: "subheading",
      fieldLabel: "Subkop",
      optional: true,
    }),
    ...getHeadingFields({
      fieldName: "heading",
      fieldLabel: "Koptekst",
      optional: true,
    }),
    {
      name: "text",
      label: "Tekst",
      type: "group",
      required: true,
      fields: [RichTextField({ required: true })],
    },
    ...getButtonLinkFields({ optional: true }),
    {
      name: "centered",
      label: "Gecentreerd",
      type: "checkbox",
      defaultValue: false,
    },
    {
      name: "width",
      label: "Breedte",
      type: "select",
      options: [
        {
          label: "Klein",
          value: "small",
        },
        {
          label: "Middel",
          value: "medium",
        },
        {
          label: "Groot",
          value: "large",
        },
      ],
      defaultValue: "medium",
      required: true,
    },
    ...getPaddingFields(),
    ...getBlockSettingsFields(),
  ],
};
