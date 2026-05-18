import type { GlobalConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { blockConfigs } from "@/blocks/config";
import { generateHomeUrl, populatePublishedAtGlobalField } from "@/hooks";
import { revalidateHomepage } from "@/hooks/revalidate";
import { getMetaFields } from "@/utils";
import { getPreviewPathGlobal } from "@/utils/preview";

export const Home: GlobalConfig = {
  slug: "home",
  label: "Homepagina",
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: "Pagina's",
    livePreview: {
      url: async ({ data }) =>
        await getPreviewPathGlobal({ global: "home", data }),
    },
    preview: async (data) =>
      await getPreviewPathGlobal({ global: "home", data }),
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Inhoud",
          fields: [
            {
              name: "blocks",
              label: "Blokken",
              type: "blocks",
              blocks: blockConfigs,
              defaultValue: [],
            },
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
        beforeChange: [generateHomeUrl],
      },
    },
  ],
  hooks: {
    afterChange: [revalidateHomepage],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    max: 30,
  },
};
