import type { GlobalConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import {
  generatePractitionersUrl,
  populatePublishedAtGlobalField,
} from "@/hooks";
import { revalidatePractitionersPage } from "@/hooks/revalidate";
import { getMetaFields } from "@/utils";
import { getPreviewPathGlobal } from "@/utils/preview";

export const PractitionersPage: GlobalConfig = {
  slug: "practitioners-page",
  label: "Behandelaren (pagina)",
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: "Pagina's",
    livePreview: {
      url: async ({ data }) =>
        await getPreviewPathGlobal({ global: "practitioners-page", data }),
    },
    preview: async (data) =>
      await getPreviewPathGlobal({ global: "practitioners-page", data }),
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
        beforeChange: [generatePractitionersUrl],
      },
    },
  ],
  hooks: {
    afterChange: [revalidatePractitionersPage],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    max: 30,
  },
};
