import type { GlobalConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { DEFAULT_LOCALE } from "@/constants";
import type { LocaleOption } from "@/types";
import { getButtonLinkFields, getHeadingFields } from "@/utils";
import { getPreviewPathGlobal } from "@/utils/preview";
import { getGlobal } from "@/utils/server";

export const Hero: GlobalConfig = {
  slug: "hero",
  label: "Hero-sectie (homepagina)",
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: "Pagina's",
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
    ...getHeadingFields({
      hiddenFields: ["icon"],
    }),
    {
      name: "paragraph",
      label: "Paragraaf",
      type: "group",
      required: true,
      fields: [
        {
          name: "text",
          label: "Tekst",
          type: "textarea",
          defaultValue: "",
          localized: true,
          required: true,
        },
      ],
    },
    ...getButtonLinkFields(),
    ...getButtonLinkFields({
      fieldName: "button2",
      fieldLabel: "Tweede knop",
      optional: true,
    }),
  ],
  versions: {
    drafts: {
      schedulePublish: true,
    },
    max: 30,
  },
};
