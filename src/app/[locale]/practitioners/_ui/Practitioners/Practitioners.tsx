import { getLocale, getTranslations } from "next-intl/server";
import { twMerge } from "tailwind-merge";
import type { LocaleOption } from "@/types";
import {
  getFilteredPractitioners,
  getPractitionersFilterOptions,
} from "../../actions";
import PractitionersClient from "./PractitionersClient";

type LegalLink = { text: string; url: string };

type PractitionersProps = {
  className?: string;
  legalLinks: LegalLink[];
};

const Practitioners: React.FC<PractitionersProps> = async ({
  className,
  legalLinks,
}) => {
  const locale = (await getLocale()) as LocaleOption | undefined;
  const [t, filterOptions, allPractitioners] = await Promise.all([
    getTranslations("practitioners"),
    getPractitionersFilterOptions(locale ?? "nl"),
    getFilteredPractitioners({}),
  ]);

  return (
    <section
      className={twMerge(
        "relative w-full overflow-hidden py-28",
        "flex flex-col items-center",
        className,
      )}
    >
      {/* Abstract background squares */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <div className="absolute left-[5%] top-[12%] h-32 w-32 rotate-12 rounded-2xl bg-primary/5 de:h-40 de:w-40" />
        <div className="absolute right-[8%] top-[25%] h-24 w-24 -rotate-6 rounded-xl bg-tertiary/10 de:h-32 de:w-32" />
        <div className="absolute bottom-[20%] left-[3%] h-28 w-28 rotate-[-15deg] rounded-2xl bg-secondary/20 de:h-36 de:w-36" />
        <div className="absolute bottom-[35%] right-[12%] h-20 w-20 rotate-45 rounded-xl bg-primary/8 de:h-28 de:w-28" />
        <div className="absolute left-[15%] top-[45%] h-16 w-16 -rotate-12 rounded-lg bg-tertiary/8 de:h-24 de:w-24" />
        <div className="absolute right-[5%] bottom-[15%] h-36 w-36 rotate-6 rounded-2xl bg-primary/6 de:h-44 de:w-44" />
        <div className="absolute left-[25%] bottom-[25%] h-20 w-20 rotate-[-8deg] rounded-xl bg-secondary/15 de:h-28 de:w-28" />
      </div>

      <div className="relative z-10 w-11/12 max-w-7xl mx-auto flex flex-col items-center gap-12 de:gap-14">
        {/* Page header with gradient card */}
        <div className="relative w-full overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm de:max-w-4xl">
          <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-primary/[0.07]" />
          <div className="relative flex flex-col items-center gap-4 px-6 py-10 text-center de:px-12 de:py-14">
            <h1 className="font-bold text-primary text-[26px] de:text-[32px] leading-tight">
              {t("title")}
            </h1>
            <div className="flex items-center gap-2">
              <span className="h-0.5 w-12 rounded-full bg-primary/40" />
              <span className="h-0.5 w-1.5 rounded-full bg-primary" />
            </div>
          </div>
        </div>
        <PractitionersClient
          initialPractitioners={allPractitioners}
          formsOfTherapyCategoryOptions={filterOptions.formsOfTherapyCategories}
          languagesOptions={filterOptions.languages}
          treatmentsOptions={filterOptions.treatments}
          waitingTimeOptions={filterOptions.waitingTimes}
          legalLinks={legalLinks}
        />
      </div>
    </section>
  );
};

export default Practitioners;
