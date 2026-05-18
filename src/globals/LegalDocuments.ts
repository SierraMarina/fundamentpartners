import type { GlobalConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { revalidateLegalDocuments } from "@/hooks/revalidate";

export const LegalDocuments: GlobalConfig = {
  slug: "legal-documents",
  label: "Juridische documenten",
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: "Juridische pagina's",
    description:
      "Links die op de aanmeld- en behandelarenpagina onder het formulier worden getoond (bijv. privacyverklaring, kwaliteitsstatuut).",
  },
  fields: [
    {
      name: "links",
      label: "Links",
      type: "array",
      defaultValue: [],
      labels: {
        singular: "Link",
        plural: "Links",
      },
      fields: [
        {
          name: "text",
          label: "Tekst",
          type: "text",
          required: true,
          localized: true,
        },
        {
          name: "url",
          label: "URL",
          type: "text",
          required: true,
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateLegalDocuments],
  },
};
