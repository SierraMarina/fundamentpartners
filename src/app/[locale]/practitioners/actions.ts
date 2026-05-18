"use server";

import type { Where } from "payload";
import type {
  FormsOfTherapy,
  FormsOfTherapyCategory,
  Language,
  Practitioner,
  Treatment,
  WaitingTime,
} from "@/payload-types";
import type { LocaleOption } from "@/types";
import { getCachedPayload } from "@/utils/payload";

export type FilterOption = { id: number; name: string };

export type WaitingTimeFilterOption = {
  id: number;
  name: string;
  numDays: number;
};

export type PractitionersFilterOptions = {
  formsOfTherapy: FilterOption[];
  formsOfTherapyCategories: FilterOption[];
  languages: FilterOption[];
  treatments: FilterOption[];
  waitingTimes: WaitingTimeFilterOption[];
};

export const getPractitionersFilterOptions = async (
  locale: LocaleOption,
): Promise<PractitionersFilterOptions> => {
  const payload = await getCachedPayload();

  const [
    formsOfTherapyRes,
    formsOfTherapyCategoriesRes,
    languagesRes,
    treatmentsRes,
    waitingTimesRes,
  ] = await Promise.all([
    payload.find({
      collection: "forms-of-therapy",
      depth: 0,
      limit: 100,
      locale,
    }),
    payload.find({
      collection: "forms-of-therapy-categories",
      depth: 0,
      limit: 100,
      locale,
    }),
    payload.find({
      collection: "languages",
      depth: 0,
      limit: 100,
      locale,
    }),
    payload.find({
      collection: "treatments",
      depth: 0,
      limit: 100,
      locale,
    }),
    payload.find({
      collection: "waiting-times",
      depth: 0,
      limit: 100,
      locale,
    }),
  ]);

  return {
    formsOfTherapy: (formsOfTherapyRes.docs as FormsOfTherapy[]).map((doc) => ({
      id: doc.id,
      name: doc.name,
    })),
    formsOfTherapyCategories: (
      formsOfTherapyCategoriesRes.docs as FormsOfTherapyCategory[]
    ).map((doc) => ({
      id: doc.id,
      name: doc.name,
    })),
    languages: (languagesRes.docs as Language[]).map((doc) => ({
      id: doc.id,
      name: doc.name,
    })),
    treatments: (treatmentsRes.docs as Treatment[]).map((doc) => ({
      id: doc.id,
      name: doc.name,
    })),
    waitingTimes: (waitingTimesRes.docs as WaitingTime[]).map((doc) => ({
      id: doc.id,
      name: doc.name,
      numDays: doc.numDays,
    })),
  };
};

export type PractitionersFilters = {
  formsOfTherapy?: number[];
  formsOfTherapyCategoryIds?: number[];
  languages?: number[];
  treatments?: number[];
  /** Maximum waiting time in days (practitioners with waitingTime <= this are shown) */
  waitingTime?: number;
  postalCode?: string;
};

/** Extract first 4 digits from Dutch postcode (e.g. "1234 AB" -> 1234) for proximity sort */
const getPostalCodeNumeric = (
  value: string | null | undefined,
): number | null => {
  if (!value || typeof value !== "string") return null;
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length !== 4) return null;
  const num = parseInt(digits, 10);
  return Number.isNaN(num) ? null : num;
};

const buildWhereClause = (filters: PractitionersFilters): Where | undefined => {
  const conditions: Where[] = [];

  if (filters.formsOfTherapy?.length) {
    conditions.push({
      formsOfTherapy: { in: filters.formsOfTherapy },
    } as Where);
  }

  if (filters.languages?.length) {
    conditions.push({
      languages: { in: filters.languages },
    } as Where);
  }

  if (filters.treatments?.length) {
    conditions.push({
      treatments: { in: filters.treatments },
    } as Where);
  }

  if (filters.waitingTime != null) {
    conditions.push({
      waitingTime: { less_than_equal: filters.waitingTime },
    } as Where);
  }

  if (conditions.length === 0) {
    return undefined;
  }

  return { and: conditions };
};

export const getFilteredPractitioners = async (
  filters: PractitionersFilters,
): Promise<Practitioner[]> => {
  const payload = await getCachedPayload();

  let effectiveFilters = filters;
  if (
    filters.formsOfTherapyCategoryIds?.length &&
    !filters.formsOfTherapy?.length
  ) {
    const formRes = await payload.find({
      collection: "forms-of-therapy",
      depth: 0,
      limit: 500,
      where: {
        category: { in: filters.formsOfTherapyCategoryIds },
      },
    });
    const formIds = (formRes.docs as { id: number }[]).map((d) => d.id);
    effectiveFilters = { ...filters, formsOfTherapy: formIds };
  }

  const where = buildWhereClause(effectiveFilters);

  const result = await payload.find({
    collection: "practitioners",
    where: where ?? {},
    limit: 100,
    depth: 1,
    sort: "lastName",
  });

  let docs = result.docs as Practitioner[];

  const userPostalNum = getPostalCodeNumeric(filters.postalCode);
  if (userPostalNum != null && docs.length > 0) {
    docs = [...docs].sort((a, b) => {
      const aNum = getPostalCodeNumeric(a.postalCode);
      const bNum = getPostalCodeNumeric(b.postalCode);
      const aDiff = aNum != null ? Math.abs(aNum - userPostalNum) : 99999;
      const bDiff = bNum != null ? Math.abs(bNum - userPostalNum) : 99999;
      if (aDiff !== bDiff) return aDiff - bDiff;
      return (a.lastName ?? "").localeCompare(b.lastName ?? "");
    });
  }

  return docs;
};
