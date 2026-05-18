/**
 * Ensure filter collections (categories, forms-of-therapy, professions, treatments, languages)
 * contain the canonical entries. Creates any missing entries.
 * Run: npm run seed:filter-collections
 */
import { getPayload } from "payload";
import configPromise from "../src/payload.config";

const FORMS_OF_THERAPY_CATEGORIES = [
  "Volledig online behandeling",
  "Deels online behandeling",
  "Fysieke behandeling",
];

/** Form of therapy name -> category name */
const FORMS_OF_THERAPY_WITH_CATEGORY: [string, string][] = [
  ["E-health", "Volledig online behandeling"],
  ["Volledig online behandeling", "Volledig online behandeling"],
  ["Deels online behandeling", "Deels online behandeling"],
  ["Groepstherapie", "Deels online behandeling"],
  ["Acceptance and Commitment Therapy (ACT)", "Fysieke behandeling"],
  ["Cognitieve Gedragstherapie (CGT)", "Fysieke behandeling"],
  ["EMDR", "Fysieke behandeling"],
  ["Emotionally Focused Therapy (EFT)", "Fysieke behandeling"],
  ["Interpersoonlijke therapie (IPT)", "Fysieke behandeling"],
  ["Inzichtgevende therapie", "Fysieke behandeling"],
  ["Lichaamsgerichte (psychomotorische) therapie", "Fysieke behandeling"],
  ["Mentalization-Based Treatment (MBT)", "Fysieke behandeling"],
  ["Oplossingsgerichte therapie", "Fysieke behandeling"],
  ["Psychotherapie", "Fysieke behandeling"],
  ["Schematherapie", "Fysieke behandeling"],
  ["Systeemtherapie", "Fysieke behandeling"],
];

const PROFESSIONS = [
  "Arts",
  "Psychiater",
  "Gz-psycholoog",
  "Klinisch psycholoog",
  "Kind en jeugdpsycholoog NIP",
  "Orthopedagoog",
  "Orthopedagoog-generalist",
  "Vaktherapeut",
  "WO-psycholoog",
  "Psychotherapeut",
  "GGZ-agoog",
  "Sociaal Psychiatrisch Verpleegkundige",
];

const TREATMENTS = [
  "AD(H)D",
  "Angst",
  "Autisme",
  "Depressie",
  "Dwangstoornis",
  "Persoonlijkheidsstoornis (licht)",
  "Somatisch-symptoomstoornis",
  "Trauma",
];

const LANGUAGES = [
  "Nederlands",
  "Engels",
  "Turks",
  "Marokkaans",
  "Spaans",
  "Farsi / Dari",
  "Arabisch",
  "Tingrinya",
  "Berbers",
];

function findIdByName(map: Map<string, number>, name: string): number | null {
  const normalized = name.trim().toLowerCase();
  for (const [key, id] of map) {
    if (key.toLowerCase() === normalized) return id;
  }
  return null;
}

async function ensureEntries(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection:
    | "forms-of-therapy-categories"
    | "professions"
    | "treatments"
    | "languages",
  names: string[],
): Promise<Map<string, number>> {
  const res = await payload.find({
    collection,
    depth: 0,
    limit: 500,
    sort: "name",
  });
  const map = new Map<string, number>();
  for (const doc of res.docs as { id: number; name: string }[]) {
    map.set(doc.name, doc.id);
  }

  let created = 0;
  for (const name of names) {
    const n = name.trim();
    if (!n) continue;
    if (findIdByName(map, n) != null) continue;
    const newDoc = await payload.create({
      collection,
      data: { name: n },
      overrideAccess: true,
      context: { disableRevalidate: true },
    });
    const createdDoc = newDoc as { id: number; name: string };
    map.set(createdDoc.name, createdDoc.id);
    created++;
    console.log("Created", collection, ":", createdDoc.name);
  }
  console.log(collection, ":", map.size, "total,", created, "new.");
  return map;
}

async function ensureFormsOfTherapy(
  payload: Awaited<ReturnType<typeof getPayload>>,
  categoryByName: Map<string, number>,
): Promise<void> {
  const res = await payload.find({
    collection: "forms-of-therapy",
    depth: 0,
    limit: 500,
    sort: "name",
  });
  const map = new Map<string, number>();
  for (const doc of res.docs as { id: number; name: string }[]) {
    map.set(doc.name, doc.id);
  }

  let created = 0;
  let updated = 0;
  for (const [formName, categoryName] of FORMS_OF_THERAPY_WITH_CATEGORY) {
    const n = formName.trim();
    if (!n) continue;
    const categoryId = findIdByName(categoryByName, categoryName);
    if (categoryId == null) {
      console.warn("Category not found:", categoryName);
      continue;
    }
    const existingId = findIdByName(map, n);
    if (existingId != null) {
      const existing = res.docs.find(
        (d) => (d as { id: number }).id === existingId,
      ) as { id: number; category?: number } | undefined;
      if (existing?.category !== categoryId) {
        await payload.update({
          collection: "forms-of-therapy",
          id: existingId,
          data: { category: categoryId },
          overrideAccess: true,
          context: { disableRevalidate: true },
        });
        updated++;
      }
      continue;
    }
    const newDoc = await payload.create({
      collection: "forms-of-therapy",
      data: { name: n, category: categoryId },
      overrideAccess: true,
      context: { disableRevalidate: true },
    });
    const createdDoc = newDoc as { id: number; name: string };
    map.set(createdDoc.name, createdDoc.id);
    created++;
    console.log(
      "Created forms-of-therapy:",
      createdDoc.name,
      "->",
      categoryName,
    );
  }
  console.log(
    "forms-of-therapy:",
    map.size,
    "total,",
    created,
    "new,",
    updated,
    "updated.",
  );
}

async function main() {
  const payload = await getPayload({ config: configPromise });

  const categoryByName = await ensureEntries(
    payload,
    "forms-of-therapy-categories",
    FORMS_OF_THERAPY_CATEGORIES,
  );
  await ensureFormsOfTherapy(payload, categoryByName);
  await ensureEntries(payload, "professions", PROFESSIONS);
  await ensureEntries(payload, "treatments", TREATMENTS);
  await ensureEntries(payload, "languages", LANGUAGES);

  console.log("Done. All filter collections seeded.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
