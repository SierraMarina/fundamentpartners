import type { GlobalConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { RichTextField } from "@/fields";
import {
  generatePrivacyPolicyUrl,
  populatePublishedAtGlobalField,
} from "@/hooks";
import { revalidatePrivacyPolicy } from "@/hooks/revalidate";
import { getMetaFields } from "@/utils";
import { getPreviewPathGlobal } from "@/utils/preview";

export const PrivacyPolicy: GlobalConfig = {
  slug: "privacy-policy",
  label: "Privacybeleid",
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: "Juridische pagina's",
    livePreview: {
      url: async ({ data }) =>
        await getPreviewPathGlobal({ global: "privacy-policy", data }),
    },
    preview: async (data) =>
      await getPreviewPathGlobal({ global: "privacy-policy", data }),
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Inhoud",
          fields: [
            RichTextField({
              name: "content",
              label: "Inhoud",
              required: true,
            }),
          ],
        },
        {
          name: "meta",
          label: "SEO",
          fields: getMetaFields(),
        },
      ],
    },
    {
      name: "publishedAt",
      label: "Gepubliceerd op",
      type: "date",
      admin: {
        date: {
          pickerAppearance: "dayAndTime",
          displayFormat: "dd-MM-yyyy HH:mm",
        },
        position: "sidebar",
      },
      hooks: {
        beforeChange: [populatePublishedAtGlobalField],
      },
    },
    {
      name: "url",
      label: "Pagina-URL",
      type: "text",
      localized: true,
      admin: {
        readOnly: true,
        position: "sidebar",
        description: "Wordt automatisch ingesteld",
      },
      hooks: {
        beforeChange: [generatePrivacyPolicyUrl],
      },
    },
  ],
  hooks: {
    afterChange: [revalidatePrivacyPolicy],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    max: 30,
  },
};
