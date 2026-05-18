/**
 * Seed practitioners from the provided table data.
 * Run: npm run seed:practitioners
 * Creates missing languages and treatments. Run seed:filter-collections and seed:waiting-times first.
 * Fields with value "volgt" (or starting with "volgt") are skipped.
 */
import { getPayload } from "payload";
import configPromise from "../src/payload.config";

function isVolgt(value: string | undefined): boolean {
  if (value == null || typeof value !== "string") return true;
  const v = value.trim().toLowerCase();
  return v === "volgt" || v.startsWith("volgt");
}

const MAX_FIRST_LINE_AS_HEADING = 120;
const MAX_LAST_AS_QUOTE = 100;
const BOLD_FIRST_SENTENCE_UP_TO = 80;

function textNode(
  text: string,
  bold = false,
): { type: "text"; text: string; format?: number; version: number } {
  return {
    type: "text",
    text: text || " ",
    version: 1,
    ...(bold ? { format: 1 } : {}),
  };
}

function paragraphChildren(
  paragraph: string,
  boldFirstSentence = false,
): { type: "text"; text: string; format?: number; version: number }[] {
  const t = paragraph.trim() || " ";
  if (!boldFirstSentence) return [textNode(t)];
  const dot = t.indexOf(". ");
  if (dot === -1 || dot > BOLD_FIRST_SENTENCE_UP_TO) return [textNode(t)];
  return [textNode(t.slice(0, dot + 1), true), textNode(t.slice(dot + 1))];
}

/** Build Lexical rich text from plain text with headings, bold intro, and blockquote closing. */
function plainTextToLexical(plainText: string): {
  root: {
    type: string;
    children: unknown[];
    direction: "ltr" | null;
    format: string;
    indent: number;
    version: number;
  };
} {
  const trimmed = plainText.trim();
  const paragraphs = trimmed ? trimmed.split(/\n\n+/).filter(Boolean) : [""];
  if (paragraphs.length === 0) {
    return {
      root: {
        type: "root",
        direction: "ltr",
        format: "",
        indent: 0,
        version: 1,
        children: [
          {
            type: "paragraph",
            format: "",
            indent: 0,
            version: 1,
            direction: "ltr",
            children: [textNode(" ")],
          },
        ],
      },
    };
  }

  const first = paragraphs[0]!.trim();
  const last = paragraphs[paragraphs.length - 1]!.trim();
  const useFirstAsHeading =
    first.length <= MAX_FIRST_LINE_AS_HEADING && first.length > 0;
  const useLastAsQuote =
    paragraphs.length > 1 &&
    last.length <= MAX_LAST_AS_QUOTE &&
    /welkom|contact|uit te zoeken|graag|vragen/i.test(last);

  const blocks: unknown[] = [];

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i]!.trim() || " ";
    const isFirst = i === 0;
    const isLast = i === paragraphs.length - 1;

    if (isFirst && useFirstAsHeading) {
      blocks.push({
        type: "heading",
        tag: "h3",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr" as const,
        children: [textNode(p)],
      });
      continue;
    }

    if (isLast && useLastAsQuote) {
      blocks.push({
        type: "quote",
        version: 1,
        direction: "ltr" as const,
        children: [
          {
            type: "paragraph",
            format: "",
            indent: 0,
            version: 1,
            direction: "ltr" as const,
            children: paragraphChildren(p),
          },
        ],
      });
      continue;
    }

    const boldFirst = isFirst && !useFirstAsHeading;
    blocks.push({
      type: "paragraph",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: paragraphChildren(p, boldFirst),
    });
  }

  return {
    root: {
      type: "root",
      direction: "ltr",
      format: "",
      indent: 0,
      version: 1,
      children: blocks,
    },
  };
}

function normalizeWebsite(url: string): string {
  const u = url.trim();
  if (!u) return u;
  if (/^https?:\/\//i.test(u)) return u;
  return `https://${u.startsWith("www.") ? u : `www.${u}`}`;
}

const ROWS = [
  {
    name: "Hanae Taib",
    profession: "WO-Psycholoog",
    formsOfTherapy:
      "Islamitische psychologie, Deels online behandeling, E-health, Groepstherapie, Volledig online behandeling",
    languages: "Nederlands, Arabisch Engels",
    gender: "vrouw",
    treatments: "",
    city: "s Gravenhage",
    waitingTime: "Korter dan 1 week",
    company: "TA-IP",
    phoneNumber: "volgt",
    profileText: "volgt",
    website: "volgtB5",
  },
  {
    name: "Shaimae El Fargoussi",
    profession: "WO-Psycholoog",
    formsOfTherapy:
      "Cognitieve Gedragstherapie (CGT), EMDR, Schematherapie, Deels online behandeling, E-health, Groepstherapie, Volledig online behandeling",
    languages: "Nederlands, Berbers, Engels",
    gender: "vrouw",
    treatments: "",
    city: "Rotterdam",
    waitingTime: "Korter dan 1 week",
    company: "Nafs Therapie",
    phoneNumber: "volgt",
    profileText: "volgt",
    website: "volgt",
  },
  {
    name: "Imaan Abdelkadir",
    profession: "Orthopedagoog",
    formsOfTherapy:
      "Deels online behandeling, E-health, Groepstherapie, Volledig online behandeling",
    languages: "Nederlands, Engels",
    gender: "vrouw",
    treatments:
      "stress, angst, spanningsklachten, stemmingsklachten, emotieregulatieproblemen, aandacht- en concentratieproblemen",
    city: "Rotterdam",
    waitingTime: "Korter dan 1 week",
    company: "Praktijk Muraayah",
    phoneNumber: "0641098533",
    profileText: `Ik ben Imaan, basis orthopedagoog (WO), SKJ geregistreerd, en eigenaar van Praktijk Muraayah. Muraayah is afgeleid van het Somalische woord muraayad, wat spiegel betekent. Het verwijst naar zelfinzicht, reflectie en groei. In de afgelopen jaren heb ik ervaring opgedaan binnen verschillende contexten, waaronder de gemeente en Veilig Thuis, waar ik heb gewerkt met uiteenlopende hulpvragen en complexe situaties. Vanuit deze ervaring bundel ik mijn kennis en expertise en bied ik nu behandeling binnen de generalistische Basis GGZ.

In mijn behandelstijl combineer ik een warm, cultuursensitief en betrokken benadering met een gestructureerde aanpak. Ik vind het belangrijk dat cliënten zich veilig voelen en zich gehoord en begrepen voelen, terwijl we tegelijkertijd werken aan heldere doelen en concrete stappen die helpen in het dagelijks leven. De begeleiding is gericht op het vergroten van inzicht, het versterken van emotieregulatie en het ontwikkelen van vaardigheden die op de lange termijn ondersteunen.

Ik werk voornamelijk met vrouwen, met specifieke affiniteit voor moslimvrouwen, die zich herkennen in thema's rondom identiteit, innerlijke onrust en balans tussen verschillende rollen. Klachten waarmee cliënten bij mij terecht kunnen zijn, zijn onder andere stress- en overbelasting, angst- en spanningsklachten, stemmingsklachten, emotieregulatieproblemen en aandacht- en concentratieproblemen.`,
    website: "www.Muraayah.nl",
  },
  {
    name: "Marouane Bouarfa",
    profession: "WO-Psycholoog",
    formsOfTherapy:
      "Cognitieve Gedragstherapie (CGT), EMDR, Acceptance and Commitment Therapy (ACT), Deels online behandeling, E-health, Groepstherapie, Volledig online behandeling",
    languages: "Nederlands, Arabisch, Engels",
    gender: "man",
    treatments: "Angst, somberheid, trauma, negatief zelfbeeld",
    city: "Rotterdam",
    waitingTime: "Korter dan 1 week",
    company: undefined,
    phoneNumber: undefined,
    profileText: undefined,
    website: undefined,
  },
  {
    name: "Maryam Karacaburun",
    profession: "WO-Psycholoog",
    formsOfTherapy:
      "Cognitieve Gedragstherapie (CGT), EMDR, Schematherapie, Deels online behandeling, E-health, Groepstherapie, Volledig online behandeling",
    languages: "Nederlands, Berbers, Engels, Turks",
    gender: "vrouw",
    treatments: "",
    city: "Amsterdam",
    waitingTime: "Korter dan 1 week",
    company: "Praktijk Ontwikkeling, Diagnostiek en Begeleiding",
    phoneNumber: "volgt",
    profileText: "volgt",
    website: "volgt",
  },
  {
    name: "Nabila Ahadi",
    profession: "WO-Psycholoog",
    formsOfTherapy:
      "Acceptance and Commitment Therapy (ACT), Cognitieve Gedragstherapie (CGT), EMDR, Schematherapie, Deels online behandeling, E-health, Groepstherapie, Volledig online behandeling",
    languages: "Nederlands, Farsi/Dari, Engels, Spaans",
    gender: "vrouw",
    treatments: "",
    city: "Rotterdam",
    waitingTime: "Korter dan 1 week",
    company: "Inner Noor Psychology",
    phoneNumber: "0623104124",
    profileText: `Ik ben Nabila Ahadi.
In mijn psychologiepraktijk Inner Noor help ik jou om inzicht te krijgen in je innerlijke wereld: waar je gedachten, gevoelens en gedrag vandaan komen, en welke patronen je soms ongemerkt in de weg staan.
Bij mij kun je terecht voor individuele behandelingen, live of online, volledig afgestemd op jouw behoeften. Samen kijken we naar wat jou belemmert en welke stappen jou helpen om weer innerlijke rust te ervaren.
Of je nu worstelt met angsten, depressie of burn-out, je onzeker voelt over jezelf, of oude trauma's wil verwerken, samen ontdekken we welke aanpak het beste aansluit. Er wordt gewerkt met bewezen methoden zoals EMDR-traumabehandeling, cognitieve gedragstherapie (CGT), Acceptance & Commitment Therapy (ACT), schematherapie, mindfulness en meditatie. Zo krijg je niet alleen inzicht in wat er speelt, maar leer je ook concreet hoe je patronen doorbreekt.
Mijn begeleiding is empathisch, verbindend en rustgevend. Stap voor stap leer je hoe je bewuster kan leven, los van de automatische piloot, en richting te geven aan een leven die echt bij jou past.`,
    website: "innernoor.com",
  },
  {
    name: "Leuam Woldebruk",
    profession: "GZ-Psycholoog",
    formsOfTherapy:
      "Cognitieve Gedragstherapie (CGT), Acceptance and Commitment Therapy (ACT), EMDR, Schematherapie, Deels online behandeling, E-health, Groepstherapie, Volledig online behandeling",
    languages: "Nederlands, Tingrinya, Engels",
    gender: "vrouw",
    treatments:
      "Angst, somberheid, trauma, identiteitsvragen, negatief zelfbeeld",
    city: "Rotterdam",
    waitingTime: "Korter dan 1 week",
    company: "volgt",
    phoneNumber: "volgt",
    profileText: `Je merkt dat het niet meer stroomt.
Je hoofd staat vaak aan.
Je voelt je moe, onrustig of onzeker over wie je bent en waar je naartoe wilt.
Ik werk met Gen Z en millennials die vastlopen door angst, somberheid, trauma, identiteitsvragen of een negatief zelfbeeld. Vaak lopen meerdere dingen door elkaar en ontbreekt het overzicht.
Sinds 2015 werk ik binnen de kinder en jeugdpsychiatrie. In die jaren werkte ik met jeugdigen en met (jong)volwassenen binnen de basis en specialistische ggz. Ik zag hoe klachten zich ontwikkelen en hoe ervaringen en patronen kunnen doorwerken in latere levensfasen. Momenteel bied ik binnen de basis ggz behandeling aan Gen Z en millennials.
In mijn werk vind ik het belangrijk dat jij je gezien en gehoord voelt. Ik neem de tijd om jouw verhaal te leren kennen en sluit aan bij jouw hulpvraag vanuit een transcultureel perspectief, met aandacht voor jouw achtergrond, context en identiteit. Samen kijken we wat er speelt en wat jou kan helpen om weer verder te komen. Ik werk onder andere met cognitieve gedragstherapie, ACT, EMDR en schematherapeutisch denken.
Je hoeft het niet alleen uit te zoeken. Je bent welkom.`,
    website: "volgt",
  },
  {
    name: "Ikram Hajji",
    profession: "GZ-Psycholoog",
    formsOfTherapy:
      "Cognitieve Gedragstherapie (CGT), Acceptance and Commitment Therapy (ACT), EMDR, Schematherapie, Deels online behandeling, E-health, Groepstherapie, Volledig online behandeling",
    languages: "Nederlands, Arabisch, Engels",
    gender: "vrouw",
    treatments: "F25",
    city: "Rotterdam",
    waitingTime: "Korter dan 1 maand",
    company: "G.R.I.P.",
    phoneNumber: "volgt",
    profileText: "volgt",
    website: "www.ggzgrip.nl",
  },
];

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: parts[0] };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

function parseList(value: string): string[] {
  return value
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Split "Arabisch Engels" into ["Arabisch", "Engels"] etc. */
function parseLanguages(value: string): string[] {
  const parts = parseList(value);
  const result: string[] = [];
  for (const p of parts) {
    if (p.includes(" ")) {
      result.push(
        ...p
          .split(/\s+/)
          .map((s) => s.trim())
          .filter(Boolean),
      );
    } else {
      result.push(p);
    }
  }
  return result;
}

function mapGender(
  g: string,
): "male" | "female" | "non-binary" | "prefer-not-to-say" | null {
  const lower = g.trim().toLowerCase();
  if (lower === "man" || lower === "male") return "male";
  if (lower === "vrouw" || lower === "v" || lower === "female") return "female";
  if (lower === "non-binair" || lower === "non-binary") return "non-binary";
  return null;
}

function findIdByName(
  map: Map<string, number>,
  name: string,
  alternatives?: string[],
): number | null {
  const normalized = name.trim().toLowerCase();
  for (const [key, id] of map) {
    if (key.toLowerCase() === normalized) return id;
  }
  if (alternatives) {
    for (const alt of alternatives) {
      const a = alt.trim().toLowerCase();
      for (const [key, id] of map) {
        if (key.toLowerCase() === a) return id;
      }
    }
  }
  return null;
}

const WAITING_TIME_ALIASES: Record<string, string[]> = {
  "Korter dan 1 week": ["Korter dan 1 week"],
  "Korter dan 1 maand": ["Korter dan 1 maand", "4 weken"],
};

/** Ensure all names exist in the collection; create missing ones. Returns map name -> id. */
async function ensureCollectionEntries(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection: "languages" | "treatments" | "forms-of-therapy",
  names: string[],
  existingMap: Map<string, number>,
): Promise<Map<string, number>> {
  const map = new Map(existingMap);
  const seenNormalized = new Set<string>();
  for (const name of names) {
    const n = name.trim();
    if (!n) continue;
    const key = n.toLowerCase();
    if (seenNormalized.has(key)) continue;
    seenNormalized.add(key);
    const existing = findIdByName(map, n);
    if (existing != null) continue;
    const created = await payload.create({
      collection,
      data: { name: n },
      overrideAccess: true,
      context: { disableRevalidate: true },
    });
    const doc = created as { id: number; name: string };
    map.set(doc.name, doc.id);
    console.log("Created", collection, doc.name, "(", doc.id, ")");
  }
  return map;
}

async function main() {
  const payload = await getPayload({ config: configPromise });

  const [
    formsOfTherapyRes,
    languagesRes,
    treatmentsRes,
    professionsRes,
    waitingTimesRes,
  ] = await Promise.all([
    payload.find({
      collection: "forms-of-therapy",
      depth: 0,
      limit: 500,
      sort: "name",
    }),
    payload.find({
      collection: "languages",
      depth: 0,
      limit: 500,
      sort: "name",
    }),
    payload.find({
      collection: "treatments",
      depth: 0,
      limit: 500,
      sort: "name",
    }),
    payload.find({
      collection: "professions",
      depth: 0,
      limit: 500,
      sort: "name",
    }),
    payload.find({
      collection: "waiting-times",
      depth: 0,
      limit: 100,
      sort: "name",
    }),
  ]);

  const formsOfTherapyByName = new Map<string, number>();
  for (const doc of formsOfTherapyRes.docs as { id: number; name: string }[]) {
    formsOfTherapyByName.set(doc.name, doc.id);
  }
  let languagesByName = new Map<string, number>();
  for (const doc of languagesRes.docs as { id: number; name: string }[]) {
    languagesByName.set(doc.name, doc.id);
  }
  let treatmentsByName = new Map<string, number>();
  for (const doc of treatmentsRes.docs as { id: number; name: string }[]) {
    treatmentsByName.set(doc.name, doc.id);
  }
  const professionsByName = new Map<string, number>();
  for (const doc of professionsRes.docs as { id: number; name: string }[]) {
    professionsByName.set(doc.name, doc.id);
  }
  const waitingTimeNumDaysByName = new Map<string, number>();
  for (const doc of waitingTimesRes.docs as {
    id: number;
    name: string;
    numDays: number;
  }[]) {
    waitingTimeNumDaysByName.set(doc.name, doc.numDays);
  }

  const allLanguageNames = new Set<string>();
  const allTreatmentNames = new Set<string>();
  for (const row of ROWS) {
    parseLanguages(row.languages).forEach((n) => allLanguageNames.add(n));
    parseList(row.treatments).forEach((n) => allTreatmentNames.add(n));
  }
  languagesByName = await ensureCollectionEntries(
    payload,
    "languages",
    [...allLanguageNames],
    languagesByName,
  );
  treatmentsByName = await ensureCollectionEntries(
    payload,
    "treatments",
    [...allTreatmentNames],
    treatmentsByName,
  );

  console.log("Filter options ready:", {
    formsOfTherapy: formsOfTherapyByName.size,
    languages: languagesByName.size,
    treatments: treatmentsByName.size,
    professions: professionsByName.size,
    waitingTimes: waitingTimeNumDaysByName.size,
  });

  for (const row of ROWS) {
    const { firstName, lastName } = splitName(row.name);
    const formIds = parseList(row.formsOfTherapy)
      .map((n) => findIdByName(formsOfTherapyByName, n))
      .filter((id): id is number => id != null);
    const langIds = parseLanguages(row.languages)
      .map((n) => findIdByName(languagesByName, n))
      .filter((id): id is number => id != null);
    const treatmentIds = parseList(row.treatments)
      .map((n) => findIdByName(treatmentsByName, n))
      .filter((id): id is number => id != null);
    const professionId = row.profession
      ? findIdByName(professionsByName, row.profession)
      : null;
    const waitingTimeNumDays = row.waitingTime
      ? findIdByName(
          waitingTimeNumDaysByName,
          row.waitingTime,
          WAITING_TIME_ALIASES[row.waitingTime],
        )
      : null;

    const data: Record<string, unknown> = {
      firstName,
      lastName,
      profession: professionId ?? undefined,
      city: row.city || undefined,
      gender: mapGender(row.gender) ?? undefined,
      formsOfTherapy: formIds.length > 0 ? formIds : undefined,
      languages: langIds.length > 0 ? langIds : undefined,
      treatments: treatmentIds.length > 0 ? treatmentIds : undefined,
      waitingTime: waitingTimeNumDays ?? undefined,
    };

    if (row.company !== undefined && !isVolgt(row.company)) {
      data.company = row.company;
    }
    if (row.phoneNumber !== undefined && !isVolgt(row.phoneNumber)) {
      data.phoneNumber = row.phoneNumber;
    }
    if (row.profileText !== undefined && !isVolgt(row.profileText)) {
      data.profileText = plainTextToLexical(row.profileText);
    }
    if (row.website !== undefined && !isVolgt(row.website)) {
      data.website = normalizeWebsite(row.website);
    }

    const created = await payload.create({
      collection: "practitioners",
      data,
      overrideAccess: true,
      context: { disableRevalidate: true },
    });
    console.log("Created practitioner:", created.id, firstName, lastName);
  }

  console.log("Done. Created", ROWS.length, "practitioners.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
