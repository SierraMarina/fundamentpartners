import type { GlobalConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import {
  generateRegisterPageUrl,
  populatePublishedAtGlobalField,
} from "@/hooks";
import { revalidateRegisterPage } from "@/hooks/revalidate";
import { getMetaFields } from "@/utils";
import { getPreviewPathGlobal } from "@/utils/preview";

export const RegisterPage: GlobalConfig = {
  slug: "register-page",
  label: "Aanmelden (pagina)",
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: "Pagina's",
    livePreview: {
      url: async ({ data }) =>
        await getPreviewPathGlobal({ global: "register-page", data }),
    },
    preview: async (data) =>
      await getPreviewPathGlobal({ global: "register-page", data }),
  },
  fields: [
    {
      type: "tabs",
      tabs: [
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
        beforeChange: [generateRegisterPageUrl],
      },
    },
  ],
  hooks: {
    afterChange: [revalidateRegisterPage],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    max: 30,
  },
};
