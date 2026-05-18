import type { Block } from "payload";
import {
  getBlockSettingsFields,
  getButtonLinkFields,
  getHeadingFields,
  getSocialMediaFields,
} from "@/utils";

export const VisualBlock: Block = {
  slug: "visual-block",
  labels: {
    singular: "Visual",
    plural: "Visual blocks",
  },
  interfaceName: "VisualBlock",
  fields: [
    {
      name: "visual",
      label: "Afbeelding",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "height",
      label: "Hoogte",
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
    {
      name: "opacity",
      label: "Zichtbaarheid",
      type: "number",
      min: 0,
      max: 100,
      defaultValue: 100,
      required: true,
    },
    ...getHeadingFields({ hiddenFields: ["icon"], optional: true }),
    ...getButtonLinkFields({ optional: true }),
    ...getSocialMediaFields({ optional: true }),
    ...getBlockSettingsFields(),
  ],
};
