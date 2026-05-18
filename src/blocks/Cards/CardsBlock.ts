import type { Block } from "payload";
import { RichTextField } from "@/fields/RichTextField";
import {
  getBlockSettingsFields,
  getButtonLinkFields,
  getPaddingFields,
} from "@/utils";

export const CardsBlock: Block = {
  slug: "cards-block",
  labels: {
    singular: "Cards",
    plural: "Cards blocks",
  },
  interfaceName: "CardsBlock",
  fields: [
    {
      name: "cards",
      label: "Cards",
      type: "array",
      defaultValue: [],
      minRows: 1,
      required: true,
      fields: [
        {
          name: "image",
          label: "Afbeelding (optioneel)",
          type: "upload",
          relationTo: "media",
        },
        {
          name: "title",
          label: "Titel",
          type: "text",
          defaultValue: "",
          localized: true,
          required: true,
        },
        RichTextField({
          name: "description",
          label: "Beschrijving (optioneel)",
          required: false,
        }),
        {
          name: "leftLabel",
          label: "Linkerlabel (optioneel)",
          type: "text",
          defaultValue: "",
          localized: true,
          required: false,
        },
        {
          name: "rightLabel",
          label: "Rechterlabel (optioneel)",
          type: "text",
          defaultValue: "",
          localized: true,
          required: false,
        },
        ...getButtonLinkFields({ optional: true }),
      ],
    },
    ...getPaddingFields(),
    ...getBlockSettingsFields(),
  ],
};
