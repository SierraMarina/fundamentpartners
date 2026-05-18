import type { GlobalConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { revalidateFooter } from "@/hooks/revalidate";
import { getLinkFields } from "@/utils";

export const Footer: GlobalConfig = {
  slug: "footer",
  label: "Footer",
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: "Algemeen",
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
      name: "Paragraph",
      label: "Paragraaf",
      type: "text",
      defaultValue: "",
      localized: true,
    },
    {
      name: "email",
      label: "E-mail",
      type: "group",
      required: true,
      fields: [
        {
          name: "text",
          label: "",
          type: "text",
          defaultValue: "",
          required: true,
        },
      ],
    },
    {
      name: "phone",
      label: "Telefoon",
      type: "group",
      required: true,
      fields: [
        {
          name: "text",
          label: "",
          type: "text",
          defaultValue: "",
          required: true,
        },
      ],
    },
    {
      name: "address",
      label: "Adres",
      type: "group",
      required: true,
      fields: [
        {
          name: "line1",
          label: "Regel 1",
          type: "text",
          defaultValue: "",
          localized: true,
          required: true,
        },
        {
          name: "line2",
          label: "Regel 2 (optioneel)",
          type: "text",
          defaultValue: "",
          localized: true,
        },
        {
          name: "line3",
          label: "Regel 3 (optioneel)",
          type: "text",
          defaultValue: "",
          localized: true,
        },
        {
          name: "url",
          label: "URL",
          type: "text",
          defaultValue: "",
          required: true,
        },
      ],
    },
    {
      name: "quickLinks",
      labels: {
        singular: "Snelle link",
        plural: "Snelle links",
      },
      type: "array",
      defaultValue: [],
      minRows: 1,
      required: true,
      fields: getLinkFields(),
    },
    {
      name: "socialMediaLinks",
      label: "Social media-links",
      type: "array",
      maxRows: 4,
      minRows: 1,
      required: true,
      labels: {
        singular: "Social media-link",
        plural: "Social media-links",
      },
      fields: [
        {
          name: "icon",
          label: "Icoon (SVG-bestand)",
          type: "upload",
          relationTo: "media",
          required: true,
        },
        {
          name: "url",
          label: "Link (URL)",
          type: "text",
          defaultValue: "",
          required: true,
        },
      ],
    },
    {
      name: "legalLinks",
      label: "Juridische links",
      type: "array",
      defaultValue: [],
      minRows: 1,
      required: true,
      labels: {
        singular: "Juridische link",
        plural: "Juridische links",
      },
      fields: getLinkFields({ excludePages: [] }),
    },
    {
      name: "companyDetails",
      label: "Bedrijfsgegevens",
      type: "group",
      required: true,
      fields: [
        {
          name: "crn",
          label: "KvK-nummer",
          type: "text",
          defaultValue: "",
          required: true,
        },
        {
          name: "vat",
          label: "BTW-nummer",
          type: "text",
          defaultValue: "",
          required: true,
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    max: 30,
  },
};
