/**
 * Overwrite waiting-times collection with the canonical list.
 * Run: npm run seed:waiting-times
 */
import { getPayload } from "payload";
import configPromise from "../src/payload.config";

const WAITING_TIMES: { name: string; numDays: number }[] = [
  { name: "Korter dan 1 week", numDays: 7 },
  { name: "Korter dan 1 maand", numDays: 30 },
  { name: "Korter dan 3 maanden", numDays: 90 },
  { name: "Korter dan 6 maanden", numDays: 180 },
  { name: "Korter dan 1 jaar", numDays: 365 },
];

async function main() {
  const payload = await getPayload({ config: configPromise });

  const existing = await payload.find({
    collection: "waiting-times",
    depth: 0,
    limit: 500,
  });

  for (const doc of existing.docs as { id: number }[]) {
    await payload.delete({
      collection: "waiting-times",
      id: doc.id,
      overrideAccess: true,
      context: { disableRevalidate: true },
    });
    console.log("Deleted waiting-time id", doc.id);
  }

  for (const { name, numDays } of WAITING_TIMES) {
    const created = await payload.create({
      collection: "waiting-times",
      data: { name, numDays },
      overrideAccess: true,
      context: { disableRevalidate: true },
    });
    console.log(
      "Created waiting-time:",
      (created as { id: number; name: string; numDays: number }).name,
      "(",
      (created as { numDays: number }).numDays,
      "days)",
    );
  }

  console.log(
    "Done. Waiting-times overwritten with",
    WAITING_TIMES.length,
    "entries.",
  );
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
