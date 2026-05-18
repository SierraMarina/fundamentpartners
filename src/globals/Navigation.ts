import type { GlobalConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { DEFAULT_LOCALE } from "@/constants";
import { revalidateNavigation } from "@/hooks/revalidate";
import type { LocaleOption } from "@/types";
import { getButtonLinkFields, getLinkFields } from "@/utils";
import { getPreviewPathGlobal } from "@/utils/preview";
import { getGlobal } from "@/utils/server";

export const Navigation: GlobalConfig = {
  slug: "navigation",
  label: "Navigatie",
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: "Algemeen",
    livePreview: {
      url: async ({ locale }) => {
        const loc = (locale as unknown as LocaleOption) || DEFAULT_LOCALE;
        const home = await getGlobal("home", loc, true);
        const homeData = home
          ? ({ url: home.url } as Record<string, unknown>)
          : undefined;

        return await getPreviewPathGlobal({ global: "home", data: homeData });
      },
    },
    preview: async ({ locale }) => {
      const loc = (locale as unknown as LocaleOption) || DEFAULT_LOCALE;
      const home = await getGlobal("home", loc, true);
      const homeData = home
        ? ({ url: home.url } as Record<string, unknown>)
        : undefined;

      return await getPreviewPathGlobal({ global: "home", data: homeData });
    },
  },
  fields: [
    {
      name: "logo",
      label: "Logo",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "links",
      label: "Links",
      type: "array",
      defaultValue: [],
      labels: {
        singular: "Link",
        plural: "Links",
      },
      admin: {
        initCollapsed: true,
      },
      fields: [
        ...getLinkFields({ includeDropdown: true }),
        {
          name: "sublinks",
          label: "Sublinks",
          type: "array",
          defaultValue: [],
          admin: {
            initCollapsed: true,
            condition: (_, siblingData) => {
              return siblingData?.dropdown === true;
            },
          },
          labels: {
            singular: "Sublink",
            plural: "Sublinks",
          },
          fields: getLinkFields(),
        },
        {
          name: "showOnEveryPage",
          label: "Tonen op elke pagina",
          type: "checkbox",
          defaultValue: true,
        },
        {
          name: "showOnHomePage",
          label: "Tonen op homepagina",
          type: "checkbox",
          defaultValue: true,
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.showOnEveryPage === false;
            },
          },
        },
        {
          name: "showOnBlogPage",
          label: "Tonen op blogpagina",
          type: "checkbox",
          defaultValue: true,
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.showOnEveryPage === false;
            },
          },
        },
        {
          name: "showOnLegalPages",
          label: "Tonen op juridische pagina's",
          type: "checkbox",
          defaultValue: true,
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.showOnEveryPage === false;
            },
          },
        },
        {
          name: "pages",
          label: "Overige pagina's waarop deze link zichtbaar is",
          type: "relationship",
          relationTo: "pages",
          hasMany: true,
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.showOnEveryPage === false;
            },
          },
        },
      ],
    },
    ...getButtonLinkFields({ optional: true, hiddenFields: ["centered"] }),
    {
      name: "slideOutMenu",
      label: "Uitschuifmenu",
      type: "checkbox",
      defaultValue: false,
      required: false,
      admin: {
        hidden: true,
      },
    },
  ],
  hooks: {
    afterChange: [revalidateNavigation],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    max: 30,
  },
};
