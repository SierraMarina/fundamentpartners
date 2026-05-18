import type { CollectionConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { blockConfigs } from "@/blocks/config";
import { DEFAULT_LOCALE, LOCALES } from "@/constants";
import { SlugField } from "@/fields";
import {
  generateUrlWithoutLocale,
  populatePublishedAtCollection,
} from "@/hooks";
import { revalidatePage, revalidateDelete } from "@/hooks/revalidate";
import { getMetaFields } from "@/utils";
import { getPreviewPathCollection } from "@/utils/preview";

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: {
    singular: "Overige pagina",
    plural: "Overige pagina's",
  },
  access: {
    create: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
    delete: authenticated,
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "url", "updatedAt"],
    group: "Pagina's",
    livePreview: {
      url: ({ data }) =>
        getPreviewPathCollection({
          url: data?.url,
          collection: "pages",
        }),
    },
    preview: (data) =>
      getPreviewPathCollection({
        url: data?.url as string,
        collection: "pages",
      }),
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
      type: "tabs",
      tabs: [
        {
          label: "Hoofdinhoud",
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
        beforeChange: [populatePublishedAtCollection],
      },
    },
    SlugField({ readOnly: true }),
    {
      name: "url",
      label: "Pagina-URL (bijv. '/over-ons', '/nl/diensten/websites')",
      type: "text",
      defaultValue: "",
      localized: true,
      unique: true,
      required: true,
      admin: {
        position: "sidebar",
      },
      validate: (
        value: string | string[] | null | undefined,
        { req }: { req?: { locale?: string } },
      ) => {
        if (!value || (typeof value === "string" && value.trim() === "")) {
          return "URL mag niet leeg zijn";
        }

        if (typeof value !== "string") {
          return "URL moet een string zijn";
        }

        if (value === "/") {
          return "Het pad / is gereserveerd voor de homepagina";
        }

        if (!value.startsWith("/")) {
          return "URL moet beginnen met /";
        }

        if (value.endsWith("/")) {
          return "URL mag niet eindigen met /";
        }

        if (value.includes("//") && !value.startsWith("//")) {
          return "URL mag geen dubbele slashes bevatten";
        }

        if (!/^\/[a-zA-Z0-9\/\-_]*$/.test(value)) {
          return "URL mag geen ongeldige tekens bevatten";
        }

        const locale = req?.locale || DEFAULT_LOCALE;

        for (const loc of LOCALES) {
          if (value.startsWith(`/${loc}/`) || value === `/${loc}`) {
            if (locale === DEFAULT_LOCALE) {
              return `URL mag niet beginnen met /${loc} wanneer de taal
              ${DEFAULT_LOCALE} is`;
            }
            if (locale !== loc) {
              return `URL mag niet beginnen met /${loc} wanneer de taal
              ${locale} is`;
            }

            if (value === `/${loc}`) {
              return `Het pad /${loc} is gereserveerd voor de homepagina`;
            }

            return true;
          }
        }

        if (locale === DEFAULT_LOCALE) {
          return true;
        } else {
          return `URL moet beginnen met /${locale} wanneer de taal ${locale} is`;
        }
      },
    },
    {
      name: "urlWithoutLocale",
      label: "URL zonder taal",
      type: "text",
      localized: true,
      admin: {
        readOnly: true,
        position: "sidebar",
        description: "Wordt automatisch gegenereerd uit de URL",
      },
      hooks: {
        beforeChange: [generateUrlWithoutLocale],
      },
    },
  ],
  hooks: {
    afterChange: [revalidatePage],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    maxPerDoc: 30,
  },
};
