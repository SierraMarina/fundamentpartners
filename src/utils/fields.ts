import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from "@payloadcms/plugin-seo/fields";
import type { Field } from "payload";

export const getMetaFields = ({
  hiddenFields = [],
  relationTo = "media",
}: {
  hiddenFields?: string[];
  relationTo?: string;
} = {}): Field[] => {
  const overviewField = OverviewField({
    titlePath: "meta.title",
    descriptionPath: "meta.description",
    imagePath: "meta.image",
  });
  const titleField = MetaTitleField({});
  const descriptionField = MetaDescriptionField({});
  const imageField = MetaImageField({
    relationTo: relationTo,
  });
  const previewField = PreviewField({
    titlePath: "meta.title",
    descriptionPath: "meta.description",
  });

  return [
    {
      ...overviewField,
      admin: {
        ...(overviewField.admin || {}),
        ...(hiddenFields.includes("overview") ? { hidden: true } : {}),
      },
    } as Field,
    {
      ...titleField,
      admin: {
        ...(titleField.admin || {}),
        ...(hiddenFields.includes("title") ? { hidden: true } : {}),
      },
    } as Field,
    {
      ...descriptionField,
      admin: {
        ...(descriptionField.admin || {}),
        ...(hiddenFields.includes("description") ? { hidden: true } : {}),
      },
    } as Field,
    {
      ...imageField,
      admin: {
        ...(imageField.admin || {}),
        ...(hiddenFields.includes("image") ? { hidden: true } : {}),
      },
    } as Field,
    {
      ...previewField,
      admin: {
        ...(previewField.admin || {}),
        ...(hiddenFields.includes("preview") ? { hidden: true } : {}),
      },
    } as Field,
  ];
};

export const getBlockStyleFields = ({
  hiddenFields = [],
}: {
  hiddenFields?: string[];
} = {}): Field[] => {
  return [
    {
      name: "bgColor",
      label: "Achtergrondkleur",
      type: "select",
      options: [
        {
          label: "Transparant",
          value: "transparent",
        },
        {
          label: "Wit",
          value: "white",
        },
        {
          label: "Licht",
          value: "light",
        },
      ],
      defaultValue: "transparent",
      required: true,
      // admin: hiddenFields.includes("bgColor") ? { hidden: true } : undefined,
      admin: {
        hidden: true,
      },
    },
    {
      name: "bgElements",
      label: "Achtergrondelementen",
      type: "select",
      options: [
        {
          label: "Geen",
          value: "none",
        },
        {
          label: "Vak",
          value: "box",
        },
      ],
      defaultValue: "none",
      required: true,
      admin: hiddenFields.includes("bgElements") ? { hidden: true } : undefined,
    },
  ];
};

export const getPaddingFields = ({
  hiddenFields = [],
}: {
  hiddenFields?: string[];
} = {}): Field[] => {
  return [
    {
      name: "paddingTop",
      label: "Ruimte boven",
      type: "select",
      options: [
        {
          label: "Geen",
          value: "none",
        },
        {
          label: "Klein",
          value: "small",
        },
        {
          label: "Middel",
          value: "medium",
        },
        {
          label: "Groot",
          value: "large",
        },
      ],
      defaultValue: "medium",
      required: true,
      admin: hiddenFields.includes("paddingTop") ? { hidden: true } : undefined,
    },
    {
      name: "paddingBottom",
      label: "Ruimte onder",
      type: "select",
      options: [
        {
          label: "Geen",
          value: "none",
        },
        {
          label: "Klein",
          value: "small",
        },
        {
          label: "Middel",
          value: "medium",
        },
        {
          label: "Groot",
          value: "large",
        },
      ],
      defaultValue: "medium",
      required: true,
      admin: hiddenFields.includes("paddingBottom")
        ? { hidden: true }
        : undefined,
    },
  ];
};

export const getBlockSettingsFields = ({
  hiddenFields = [],
}: {
  hiddenFields?: string[];
} = {}): Field[] => {
  return [
    {
      name: "applyCustomId",
      label: "Aangepaste ID gebruiken",
      type: "checkbox",
      defaultValue: false,
      admin: hiddenFields.includes("applyCustomId")
        ? { hidden: true }
        : undefined,
    },
    {
      name: "customId",
      label: "Aangepaste ID",
      type: "text",
      defaultValue: "",
      required: true,
      admin: {
        ...(hiddenFields.includes("customId")
          ? { hidden: true }
          : {
              condition: (_, siblingData) => {
                return siblingData?.applyCustomId === true;
              },
            }),
      },
    },
    {
      name: "hidden",
      label: "Verborgen",
      type: "checkbox",
      defaultValue: false,
      admin: hiddenFields.includes("hidden") ? { hidden: true } : undefined,
    },
  ];
};

export const getHeadingFields = ({
  fieldName = "heading",
  fieldLabel = "Koptekst",
  hiddenFields = [],
  optional = false,
}: {
  fieldName?: string;
  fieldLabel?: string;
  hiddenFields?: string[];
  optional?: boolean;
} = {}): Field[] => {
  const fields: Field[] = [
    {
      name: "icon",
      label: "Icoon (optioneel)",
      type: "upload",
      relationTo: "media",
      admin: hiddenFields.includes("icon") ? { hidden: true } : undefined,
    },
    {
      name: "text",
      label: "Tekst",
      type: "textarea",
      defaultValue: "",
      localized: true,
      required: true,
      admin: hiddenFields.includes("text") ? { hidden: true } : undefined,
    },
  ];

  if (optional) {
    const showFieldName = `show${
      fieldName.charAt(0).toUpperCase() + fieldName.slice(1)
    }`;

    return [
      {
        name: showFieldName,
        label: `${fieldLabel} tonen`,
        type: "checkbox",
        defaultValue: false,
        admin: hiddenFields.includes(showFieldName)
          ? { hidden: true }
          : undefined,
      },
      {
        name: fieldName,
        label: fieldLabel,
        type: "group",
        required: true,
        admin: {
          ...(hiddenFields.includes(fieldName)
            ? { hidden: true }
            : {
                condition: (_data, siblingData) => {
                  return siblingData?.[showFieldName] === true;
                },
              }),
        },
        fields,
      },
    ];
  }

  return [
    {
      name: fieldName,
      label: fieldLabel,
      type: "group",
      required: true,
      admin: hiddenFields.includes(fieldName) ? { hidden: true } : undefined,
      fields,
    },
  ];
};

export const getLinkFields = ({
  hiddenFields = [],
  includeDropdown = false,
  localizedText = true,
  excludeTextField = false,
  excludePages = ["privacy-policy", "cookie-policy", "terms-and-conditions"],
}: {
  hiddenFields?: string[];
  includeDropdown?: boolean;
  localizedText?: boolean;
  excludeTextField?: boolean;
  excludePages?: string[];
} = {}): Field[] => {
  const baseFields: Field[] = [];

  if (!excludeTextField) {
    baseFields.push({
      name: "text",
      label: "Tekst",
      type: "text",
      localized: localizedText,
      required: true,
      admin: hiddenFields.includes("text") ? { hidden: true } : undefined,
    });
  }

  baseFields.push({
    name: "custom",
    label: "Aangepaste URL",
    type: "checkbox",
    defaultValue: hiddenFields.includes("custom") ? true : false,
    admin: {
      ...(hiddenFields.includes("custom")
        ? { hidden: true }
        : {
            condition: includeDropdown
              ? (_, siblingData) => {
                  return !siblingData?.dropdown || siblingData?.clickable;
                }
              : undefined,
          }),
    },
  });

  baseFields.push({
    name: "url",
    label: "URL (bijv. 'https://www.itswebday.com')",
    type: "text",
    defaultValue: "",
    localized: false,
    required: true,
    admin: {
      ...(hiddenFields.includes("url")
        ? { hidden: true }
        : {
            condition: (_, siblingData) => {
              if (includeDropdown) {
                return (
                  siblingData?.custom &&
                  (!siblingData?.dropdown || siblingData?.clickable)
                );
              }
              return siblingData?.custom;
            },
          }),
    },
  });

  baseFields.push({
    name: "scroll",
    label: "Vloeiend scrollen naar een blok",
    type: "checkbox",
    defaultValue: false,
    admin: {
      ...(hiddenFields.includes("scroll")
        ? { hidden: true }
        : {
            condition: includeDropdown
              ? (_, siblingData) => {
                  if (siblingData?.custom) {
                    return false;
                  }

                  return !siblingData?.dropdown || siblingData?.clickable;
                }
              : (_, siblingData) => {
                  return !siblingData?.custom;
                },
          }),
    },
  });

  baseFields.push({
    name: "targetPage",
    label: "Doelpagina (optioneel)",
    type: "select",
    options: [
      {
        label: "Huidige pagina",
        value: "current",
      },
      {
        label: "Homepagina",
        value: "home",
      },
      {
        label: "Overige pagina",
        value: "page",
      },
    ],
    defaultValue: "current",
    required: false,
    admin: {
      ...(hiddenFields.includes("targetPage")
        ? { hidden: true }
        : {
            condition: (_, siblingData) => {
              if (siblingData?.custom) {
                return false;
              }

              if (includeDropdown) {
                return (
                  siblingData?.scroll &&
                  (!siblingData?.dropdown || siblingData?.clickable)
                );
              }

              return siblingData?.scroll;
            },
          }),
    },
  });

  const urlTypeOptions = [
    { label: "Kies de pagina om naar te linken", value: "" },
    { label: "Homepagina", value: "home" },
    { label: "Behandelaar zoeken", value: "practitioners-page" },
    { label: "Aanmeldformulier", value: "register-page" },
    { label: "Andere pagina", value: "page" },
    { label: "Blogoverzicht", value: "blog" },
    { label: "Blogbericht", value: "blog-post" },
    { label: "Privacybeleid", value: "privacy-policy" },
    { label: "Cookiebeleid", value: "cookie-policy" },
    { label: "Algemene voorwaarden", value: "terms-and-conditions" },
  ].filter((option) => !excludePages.includes(option.value));

  baseFields.push({
    name: "urlType",
    label: "Linktype",
    type: "select",
    options: urlTypeOptions,
    defaultValue: "",
    required: true,
    admin: {
      ...(hiddenFields.includes("urlType")
        ? { hidden: true }
        : {
            condition: (_, siblingData) => {
              if (siblingData?.scroll) {
                return false;
              }

              if (includeDropdown) {
                return (
                  !siblingData?.custom &&
                  (!siblingData?.dropdown || siblingData?.clickable)
                );
              }
              return !siblingData?.custom;
            },
          }),
    },
  });

  baseFields.push({
    name: "page",
    label: "Pagina",
    type: "relationship",
    relationTo: ["pages"],
    required: true,
    admin: {
      ...(hiddenFields.includes("page")
        ? { hidden: true }
        : {
            condition: (_, siblingData) => {
              if (siblingData?.scroll && siblingData?.targetPage === "page") {
                return true;
              }

              if (siblingData?.scroll) {
                return false;
              }

              if (includeDropdown) {
                return (
                  !siblingData?.custom &&
                  (!siblingData?.dropdown || siblingData?.clickable) &&
                  siblingData?.urlType === "page"
                );
              }
              return !siblingData?.custom && siblingData?.urlType === "page";
            },
          }),
    },
    validate: (
      value: unknown,
      { siblingData }: { siblingData?: Record<string, unknown> },
    ) => {
      if (siblingData?.scroll && siblingData?.targetPage === "page" && !value) {
        return "Pagina is verplicht wanneer 'Doelpagina' 'Overige pagina' is";
      }

      if (includeDropdown) {
        if (
          !siblingData?.custom &&
          (!siblingData?.dropdown || siblingData?.clickable) &&
          siblingData?.urlType === "page" &&
          !value
        ) {
          return "Pagina is verplicht wanneer 'Linktype' 'Overige pagina' is";
        }
      } else {
        if (!siblingData?.custom && siblingData?.urlType === "page" && !value) {
          return "Pagina is verplicht wanneer 'Linktype' 'Overige pagina' is";
        }
      }
      return true;
    },
  });

  baseFields.push({
    name: "blogPost",
    label: "Blogbericht",
    type: "relationship",
    relationTo: ["blog-posts"],
    required: true,
    admin: {
      ...(hiddenFields.includes("blogPost")
        ? { hidden: true }
        : {
            condition: (_, siblingData) => {
              if (siblingData?.scroll) {
                return false;
              }

              if (includeDropdown) {
                return (
                  !siblingData?.custom &&
                  (!siblingData?.dropdown || siblingData?.clickable) &&
                  siblingData?.urlType === "blog-post"
                );
              }
              return (
                !siblingData?.custom && siblingData?.urlType === "blog-post"
              );
            },
          }),
    },
    validate: (
      value: unknown,
      { siblingData }: { siblingData?: Record<string, unknown> },
    ) => {
      if (includeDropdown) {
        if (
          !siblingData?.custom &&
          (!siblingData?.dropdown || siblingData?.clickable) &&
          siblingData?.urlType === "blog-post" &&
          !value
        ) {
          return "Blogbericht is verplicht wanneer 'Linktype' 'Blogbericht' is";
        }
      } else {
        if (
          !siblingData?.custom &&
          siblingData?.urlType === "blog-post" &&
          !value
        ) {
          return "Blogbericht is verplicht wanneer 'Linktype' 'Blogbericht' is";
        }
      }
      return true;
    },
  });

  baseFields.push({
    name: "scrollTarget",
    label: "Doelblok (bijv. 'text-block-1', 'visual-block-3', 'footer')",
    type: "text",
    defaultValue: "",
    localized: false,
    required: true,
    admin: {
      ...(hiddenFields.includes("scrollTarget")
        ? { hidden: true }
        : {
            condition: (_, siblingData) => {
              if (siblingData?.custom) {
                return false;
              }

              if (includeDropdown) {
                return (
                  siblingData?.scroll &&
                  (!siblingData?.dropdown || siblingData?.clickable)
                );
              }

              return siblingData?.scroll;
            },
          }),
    },
  });

  baseFields.push({
    name: "newTab",
    label: "Openen in nieuw tabblad",
    type: "checkbox",
    defaultValue: false,
    admin: hiddenFields.includes("newTab")
      ? { hidden: true }
      : {
          condition: (_, siblingData) => {
            if (siblingData?.scroll) {
              return false;
            }
            if (
              siblingData?.dropdown === true &&
              siblingData?.clickable === false
            ) {
              return false;
            }
            return true;
          },
        },
  });

  if (includeDropdown) {
    baseFields.push({
      name: "dropdown",
      label: "Dropdownlink",
      type: "checkbox",
      defaultValue: false,
      admin: hiddenFields.includes("dropdown") ? { hidden: true } : undefined,
    });

    baseFields.push({
      name: "clickable",
      label: "Klikbaar",
      type: "checkbox",
      defaultValue: true,
      admin: {
        ...(hiddenFields.includes("clickable")
          ? { hidden: true }
          : {
              condition: (_, siblingData) => {
                return siblingData?.dropdown === true;
              },
            }),
      },
    });
  }

  return baseFields;
};

export const getButtonLinkFields = ({
  fieldName = "button",
  fieldLabel = "Knop",
  hiddenFields = [],
  includeDropdown = false,
  localizedText = true,
  optional = false,
  excludePages = ["privacy-policy", "cookie-policy", "terms-and-conditions"],
}: {
  fieldName?: string;
  fieldLabel?: string;
  hiddenFields?: string[];
  includeDropdown?: boolean;
  localizedText?: boolean;
  optional?: boolean;
  excludePages?: string[];
} = {}): Field[] => {
  const fields: Field[] = [
    {
      name: "variant",
      label: "Variant",
      type: "select",
      options: [
        {
          label: "Primaire knop",
          value: "primaryButton",
        },
        {
          label: "Witte knop",
          value: "whiteButton",
        },
        {
          label: "Donkere knop",
          value: "darkButton",
        },
        {
          label: "Transparante knop",
          value: "transparentButton",
        },
      ],
      defaultValue: "primaryButton",
      required: true,
      admin: hiddenFields.includes("variant") ? { hidden: true } : undefined,
    },
    ...getLinkFields({
      hiddenFields,
      includeDropdown,
      localizedText,
      excludePages,
    }),
  ];

  if (optional) {
    const showFieldName = `show${
      fieldName.charAt(0).toUpperCase() + fieldName.slice(1)
    }`;

    return [
      {
        name: showFieldName,
        label: `${fieldLabel} tonen`,
        type: "checkbox",
        defaultValue: false,
        admin: hiddenFields.includes(showFieldName)
          ? { hidden: true }
          : undefined,
      },
      {
        name: fieldName,
        label: fieldLabel,
        type: "group",
        required: true,
        admin: {
          ...(hiddenFields.includes(fieldName)
            ? { hidden: true }
            : {
                condition: (_data, siblingData) => {
                  return siblingData?.[showFieldName] === true;
                },
              }),
        },
        fields,
      },
    ];
  }

  return [
    {
      name: fieldName,
      label: fieldLabel,
      type: "group",
      required: true,
      admin: hiddenFields.includes(fieldName) ? { hidden: true } : undefined,
      fields,
    },
  ];
};

export const getImageFields = ({
  fieldName = "image",
  fieldLabel = "Afbeelding",
  hiddenFields = [],
  optional = false,
}: {
  fieldName?: string;
  fieldLabel?: string;
  hiddenFields?: string[];
  optional?: boolean;
} = {}): Field[] => {
  const fields: Field[] = [
    {
      name: "file",
      label: "Bestand",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: hiddenFields.includes("file") ? { hidden: true } : undefined,
    },
    {
      name: "posMo",
      label: "Afbeeldingspositie (mobiel)",
      type: "select",
      options: [
        {
          label: "Boven",
          value: "top",
        },
        {
          label: "Onder",
          value: "bottom",
        },
      ],
      defaultValue: "bottom",
      required: true,
      admin: hiddenFields.includes("positionMo") ? { hidden: true } : undefined,
    },
    {
      name: "posDe",
      label: "Afbeeldingspositie (desktop)",
      type: "select",
      options: [
        {
          label: "Links",
          value: "left",
        },
        {
          label: "Rechts",
          value: "right",
        },
      ],
      defaultValue: "right",
      required: true,
      admin: hiddenFields.includes("positionDe") ? { hidden: true } : undefined,
    },
    {
      name: "fit",
      label: "Afbeelding passend",
      type: "select",
      options: [
        {
          label: "Bevatten",
          value: "contain",
        },
        {
          label: "Bedekken",
          value: "cover",
        },
      ],
      defaultValue: "contain",
      required: true,
      admin: hiddenFields.includes("fit") ? { hidden: true } : undefined,
    },
    {
      name: "width",
      label: "Afbeeldingsbreedte (desktop, % van sectiebreedte)",
      type: "number",
      min: 25,
      max: 75,
      defaultValue: 50,
      required: true,
      admin: hiddenFields.includes("widthDe") ? { hidden: true } : undefined,
    },
    {
      name: "height",
      label: "Afbeeldingshoogte",
      type: "select",
      options: [
        {
          label: "Klein",
          value: "small",
        },
        {
          label: "Middel",
          value: "medium",
        },
        {
          label: "Groot",
          value: "large",
        },
      ],
      defaultValue: "medium",
      required: true,
      admin: hiddenFields.includes("height")
        ? { hidden: true }
        : {
            condition: (_data, siblingData) => {
              return siblingData?.fit !== "contain";
            },
          },
    },
  ];

  if (optional) {
    const showFieldName = `show${
      fieldName.charAt(0).toUpperCase() + fieldName.slice(1)
    }`;

    return [
      {
        name: showFieldName,
        label: `${fieldLabel} tonen`,
        type: "checkbox",
        defaultValue: false,
        admin: hiddenFields.includes(showFieldName)
          ? { hidden: true }
          : undefined,
      },
      {
        name: fieldName,
        label: fieldLabel,
        type: "group",
        required: true,
        admin: {
          ...(hiddenFields.includes(fieldName)
            ? { hidden: true }
            : {
                condition: (_data, siblingData) => {
                  return siblingData?.[showFieldName] === true;
                },
              }),
        },
        fields,
      },
    ];
  }

  return [
    {
      name: fieldName,
      label: fieldLabel,
      type: "group",
      required: true,
      admin: hiddenFields.includes(fieldName) ? { hidden: true } : undefined,
      fields,
    },
  ];
};

export const getSocialMediaFields = ({
  fieldName = "socialMedia",
  fieldLabel = "Social media-links",
  hiddenFields = [],
  optional = false,
  minRows = 1,
  maxRows = 5,
}: {
  fieldName?: string;
  fieldLabel?: string;
  hiddenFields?: string[];
  optional?: boolean;
  minRows?: number;
  maxRows?: number;
} = {}): Field[] => {
  const fields: Field[] = [
    {
      name: "links",
      label: "",
      type: "array",
      defaultValue: [],
      minRows,
      maxRows,
      required: true,
      admin: {
        ...(hiddenFields.includes("links")
          ? { hidden: true, initCollapsed: true }
          : { initCollapsed: true }),
      },
      labels: {
        singular: "Link",
        plural: "Social media-links",
      },
      fields: [
        {
          name: "icon",
          label: "Icoon (SVG-bestand)",
          type: "upload",
          relationTo: "media",
          required: true,
          admin: hiddenFields.includes("icon") ? { hidden: true } : undefined,
        },
        {
          name: "url",
          label: "Link (URL)",
          type: "text",
          defaultValue: "",
          required: true,
          admin: hiddenFields.includes("url") ? { hidden: true } : undefined,
        },
      ],
    },
  ];

  if (optional) {
    const showFieldName = `show${
      fieldName.charAt(0).toUpperCase() + fieldName.slice(1)
    }`;

    return [
      {
        name: showFieldName,
        label: `${fieldLabel} tonen`,
        type: "checkbox",
        defaultValue: false,
        admin: hiddenFields.includes(showFieldName)
          ? { hidden: true }
          : undefined,
      },
      {
        name: fieldName,
        label: fieldLabel,
        type: "group",
        required: true,
        admin: {
          ...(hiddenFields.includes(fieldName)
            ? { hidden: true }
            : {
                condition: (_data, siblingData) => {
                  return siblingData?.[showFieldName] === true;
                },
              }),
        },
        fields,
      },
    ];
  }

  return [
    {
      name: fieldName,
      label: fieldLabel,
      type: "group",
      required: true,
      admin: hiddenFields.includes(fieldName) ? { hidden: true } : undefined,
      fields,
    },
  ];
};
