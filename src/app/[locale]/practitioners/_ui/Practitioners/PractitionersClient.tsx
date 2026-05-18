"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { twMerge } from "tailwind-merge";
import type { Practitioner } from "@/payload-types";
import type { FilterOption, WaitingTimeFilterOption } from "../../actions";
import { getFilteredPractitioners } from "../../actions";
import { getMediaUrlAndAlt } from "@/utils";

const TOTAL_STEPS = 5;

/** Dutch postal code: 4 digits, optional space, 2 letters (e.g. 1234 AB) */
function isValidDutchPostalCode(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0) return false;
  return /^\d{4}\s?[A-Za-z]{2}$/i.test(trimmed.replace(/\s+/g, " "));
}

type WizardForm = {
  formsOfTherapyCategories: number[];
  languages: number[];
  treatments: number[];
  waitingTime: number | undefined;
  postalCode: string;
};

type LegalLink = { text: string; url: string };

type PractitionersClientProps = {
  className?: string;
  initialPractitioners: Practitioner[];
  formsOfTherapyCategoryOptions: FilterOption[];
  languagesOptions: FilterOption[];
  treatmentsOptions: FilterOption[];
  waitingTimeOptions: WaitingTimeFilterOption[];
  legalLinks: LegalLink[];
};

function getPractitionerDisplayName(p: Practitioner): string {
  return [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ");
}

function matchSearch(p: Practitioner, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  const name = getPractitionerDisplayName(p).toLowerCase();
  const profession = (getProfessionName(p.profession) ?? "").toLowerCase();
  const city = (p.city ?? "").toLowerCase();
  const company = (p.company ?? "").toLowerCase();
  return (
    name.includes(q) ||
    profession.includes(q) ||
    city.includes(q) ||
    company.includes(q)
  );
}

function getRelationNames(value: unknown): string[] {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : [value];
  return arr
    .map((item) => {
      if (typeof item === "object" && item !== null && "name" in item) {
        const name = (item as { name?: string }).name;
        return typeof name === "string" ? name : null;
      }
      return null;
    })
    .filter((s): s is string => s != null);
}

function getWaitingTimeName(
  value: number | null | undefined,
  options: WaitingTimeFilterOption[],
): string | null {
  if (value == null) return null;
  const option = options.find((o) => o.numDays === value);
  return option?.name ?? null;
}

function getProfessionName(value: Practitioner["profession"]): string | null {
  if (value == null) return null;
  if (typeof value === "object" && "name" in value) {
    const name = (value as { name?: string }).name;
    return typeof name === "string" ? name : null;
  }
  return null;
}

function getProfileTextPlain(profileText: Practitioner["profileText"]): string {
  if (!profileText || typeof profileText !== "object") return "";
  const root = "root" in profileText ? profileText.root : null;
  if (!root || typeof root !== "object" || !("children" in root)) return "";
  const children = Array.isArray(root.children) ? root.children : [];
  const texts: string[] = [];
  function visit(nodes: unknown[]): void {
    for (const node of nodes) {
      if (typeof node === "object" && node !== null) {
        if (
          "text" in node &&
          typeof (node as { text: unknown }).text === "string"
        ) {
          texts.push((node as { text: string }).text);
        }
        if (
          "children" in node &&
          Array.isArray((node as { children: unknown }).children)
        ) {
          visit((node as { children: unknown[] }).children);
        }
      }
    }
  }
  visit(children);
  return texts.join(" ").trim();
}

const PractitionersClient: React.FC<PractitionersClientProps> = ({
  className,
  initialPractitioners,
  formsOfTherapyCategoryOptions,
  languagesOptions,
  treatmentsOptions,
  waitingTimeOptions,
  legalLinks,
}) => {
  const t = useTranslations("practitioners");
  const locale = useLocale();
  const homeHref = locale === "nl" ? "/" : `/${locale}`;
  const [practitioners, setPractitioners] =
    useState<Practitioner[]>(initialPractitioners);
  const [isFilteredByQuestionnaire, setIsFilteredByQuestionnaire] =
    useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(true);
  const [detailsPractitioner, setDetailsPractitioner] =
    useState<Practitioner | null>(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<WizardForm>({
    formsOfTherapyCategories: [],
    languages: [],
    treatments: [],
    waitingTime: undefined,
    postalCode: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredBySearch = useMemo(
    () => practitioners.filter((p) => matchSearch(p, searchQuery)),
    [practitioners, searchQuery],
  );

  useEffect(() => {
    if (modalOpen || detailsPractitioner) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalOpen, detailsPractitioner]);

  const handleMultiSelect = (
    field: keyof Pick<
      WizardForm,
      "formsOfTherapyCategories" | "languages" | "treatments"
    >,
    id: number,
  ) => {
    setForm((prev) => {
      const arr = prev[field];
      const newArr = arr.includes(id)
        ? arr.filter((v) => v !== id)
        : [...arr, id];
      return { ...prev, [field]: newArr };
    });
  };

  const handleShowResults = async () => {
    setIsLoading(true);
    try {
      const docs = await getFilteredPractitioners({
        formsOfTherapyCategoryIds:
          form.formsOfTherapyCategories.length > 0
            ? form.formsOfTherapyCategories
            : undefined,
        languages: form.languages.length > 0 ? form.languages : undefined,
        treatments: form.treatments.length > 0 ? form.treatments : undefined,
        waitingTime: form.waitingTime,
        postalCode: form.postalCode.trim() || undefined,
      });
      setPractitioners(docs);
      setIsFilteredByQuestionnaire(true);
      setModalOpen(false);
      setSearchQuery("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearFilters = () => {
    setPractitioners(initialPractitioners);
    setIsFilteredByQuestionnaire(false);
    setSearchQuery("");
  };

  const handleStartOverQuestionnaire = () => {
    setStep(1);
    setForm({
      formsOfTherapyCategories: [],
      languages: [],
      treatments: [],
      waitingTime: undefined,
      postalCode: "",
    });
  };

  const stepLabels = [
    t("formsOfTherapy"),
    t("languages"),
    t("treatments"),
    t("waitingTime"),
    t("postalCode"),
  ];

  const canProceedFromCurrentStep = useMemo(() => {
    switch (step) {
      case 1:
        return form.formsOfTherapyCategories.length > 0;
      case 2:
        return form.languages.length > 0;
      case 3:
        return form.treatments.length > 0;
      case 4:
        return form.waitingTime !== undefined;
      case 5:
        return isValidDutchPostalCode(form.postalCode);
      default:
        return false;
    }
  }, [
    step,
    form.formsOfTherapyCategories.length,
    form.languages.length,
    form.treatments.length,
    form.waitingTime,
    form.postalCode,
  ]);

  return (
    <div
      className={twMerge("w-full flex flex-col gap-10 de:gap-12", className)}
    >
      {/* Search and refine bar */}
      <motion.div
        className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm de:flex-row de:items-center de:justify-between de:gap-0 de:p-5"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="relative shrink-0 de:min-w-[350px] de:max-w-xl">
          <span
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-dark/50"
            aria-hidden
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </span>
          <input
            className={twMerge(
              "w-full rounded-xl border border-gray-200 bg-gray-50/80 py-3 pl-12 pr-4",
              "text-[16px] text-dark placeholder:text-dark/50",
              "transition-all duration-200 focus:border-primary/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20",
            )}
            type="search"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={t("searchPlaceholder")}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AnimatePresence>
            {isFilteredByQuestionnaire && (
              <motion.button
                className={twMerge(
                  "rounded-xl border border-primary/30 bg-primary/5 px-5 py-2.5",
                  "font-semibold text-primary text-[14px] transition-colors",
                  "hover:bg-primary/10 hover:border-primary/50",
                )}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={handleClearFilters}
                type="button"
              >
                {t("clearFilters")}
              </motion.button>
            )}
          </AnimatePresence>
          <motion.button
            className={twMerge(
              "rounded-xl bg-primary px-5 py-3 font-semibold text-white text-[14px]",
              "shadow-md shadow-primary/20 transition-all duration-200 hover:opacity-95 hover:shadow-lg hover:shadow-primary/25",
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setModalOpen(true)}
            type="button"
          >
            {t("openQuestionnaire")}
          </motion.button>
        </div>
      </motion.div>

      {legalLinks.length > 0 && (
        <nav
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 pb-4 text-[12px] text-dark/70 xs:gap-y-1"
          aria-label="Documenten"
        >
          {legalLinks.map((link, index) => (
            <React.Fragment key={index}>
              {index > 0 && (
                <span className="hidden text-dark/40 xs:inline" aria-hidden>
                  |
                </span>
              )}
              <Link
                href={link.url}
                className="underline transition-colors hover:text-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.text}
              </Link>
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* List heading and list (tighter spacing between them) */}
      <div className="mx-auto flex w-full flex-col gap-4 de:max-w-4xl">
        <motion.div
          className="flex flex-col gap-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.3 }}
        >
          {isFilteredByQuestionnaire && (
            <p className="text-[14px] font-medium text-primary">
              {t("showingFilteredResults")}
            </p>
          )}
          <h2 className="font-bold text-dark text-[20px] de:text-[22px]">
            {isFilteredByQuestionnaire
              ? t("resultsTitle")
              : t("allPractitioners")}{" "}
            <span className="font-normal text-dark/60">
              ({filteredBySearch.length})
            </span>
          </h2>
        </motion.div>

        {/* Practitioner list (full width, vertical) */}
        {filteredBySearch.length === 0 ? (
          <motion.div
            className="mx-auto w-full rounded-2xl border border-gray-100 bg-gray-50/50 px-8 py-16 text-center de:max-w-4xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-[15px] text-dark/70">{t("noResults")}</p>
          </motion.div>
        ) : (
          <ul className="mx-auto flex w-full flex-col gap-4 de:max-w-4xl">
            {filteredBySearch.map((p, index) => {
              const pictureMedia =
                p.picture && typeof p.picture === "object" && p.picture !== null
                  ? p.picture
                  : null;
              const { url: pictureUrl } = getMediaUrlAndAlt(pictureMedia);

              return (
                <motion.li
                  key={p.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(index * 0.05, 0.35),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <motion.button
                    className={twMerge(
                      "flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-gray-100",
                      "bg-white p-4 text-left shadow-sm transition-all duration-200",
                      "hover:border-primary/20 hover:shadow-md",
                    )}
                    onClick={() => setDetailsPractitioner(p)}
                    type="button"
                    aria-label={t("showDetails")}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {/* Profile picture or placeholder */}
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-primary/10 de:h-16 de:w-16">
                      {pictureUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          alt={getPractitionerDisplayName(p)}
                          className="h-full w-full object-cover"
                          src={pictureUrl}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-primary/50">
                          <svg
                            className="h-7 w-7 de:h-8 de:w-8"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Name, profession, city */}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-primary text-[17px] leading-snug">
                        {getPractitionerDisplayName(p)}
                      </p>
                      {getProfessionName(p.profession) && (
                        <p className="mt-0.5 text-[15px] text-dark/80">
                          {getProfessionName(p.profession)}
                        </p>
                      )}
                      {p.city && (
                        <p className="mt-0.5 text-[14px] text-dark/60">
                          {p.city}
                        </p>
                      )}
                    </div>

                    {/* Details icon */}
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-dark/60"
                      aria-hidden
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    </span>
                  </motion.button>
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>

      {mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            {/* Practitioner details modal (creative editorial layout) */}
            <AnimatePresence>
              {detailsPractitioner && (
                <motion.div
                  className="fixed inset-0 z-[1000] flex items-start justify-center p-4 overflow-y-auto min-h-screen sm:p-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="details-modal-title"
                >
                  {/* Backdrop */}
                  <motion.button
                    className="fixed inset-0 z-[1000] bg-dark/60"
                    initial={{ backdropFilter: "blur(0px)" }}
                    animate={{ backdropFilter: "blur(12px)" }}
                    exit={{ backdropFilter: "blur(0px)" }}
                    onClick={() => setDetailsPractitioner(null)}
                    type="button"
                    aria-label={t("closeDetails")}
                  />
                  {/* Modal card */}
                  <motion.div
                    className={twMerge(
                      "relative z-[1010] mx-auto my-8 w-full max-w-2xl overflow-hidden rounded-[28px]",
                      "border border-primary/10 bg-white shadow-2xl shadow-dark/15",
                    )}
                    initial={{ scale: 0.92, opacity: 0, y: 24 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.96, opacity: 0, y: 16 }}
                    transition={{
                      type: "spring",
                      damping: 28,
                      stiffness: 260,
                    }}
                  >
                    {/* Hero: photo + name + profession */}
                    <div className="relative overflow-hidden bg-linear-to-b from-secondary/30 to-transparent px-6 pt-8 pb-6 de:px-8 de:pt-10 de:pb-8">
                      <motion.button
                        className={twMerge(
                          "absolute right-4 top-4 de:right-6 de:top-6 z-10",
                          "flex h-10 w-10 items-center justify-center rounded-full",
                          "border border-dark/10 bg-white/90 text-dark/60 shadow-sm",
                          "transition-colors hover:border-primary/30 hover:bg-white hover:text-primary",
                        )}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setDetailsPractitioner(null)}
                        type="button"
                        aria-label={t("closeDetails")}
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </motion.button>

                      <div className="flex flex-col items-center text-center">
                        {detailsPractitioner.picture &&
                          (() => {
                            const pictureMedia =
                              typeof detailsPractitioner.picture === "object" &&
                              detailsPractitioner.picture !== null
                                ? detailsPractitioner.picture
                                : null;
                            const { url, alt } =
                              getMediaUrlAndAlt(pictureMedia);
                            if (!url) return null;
                            return (
                              <motion.div
                                className="relative mt-4 mb-4"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{
                                  type: "spring",
                                  damping: 20,
                                  stiffness: 200,
                                  delay: 0.05,
                                }}
                              >
                                <div className="ring-4 ring-primary/20 ring-offset-4 ring-offset-transparent rounded-full de:ring-offset-[length:6px]">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    alt={
                                      alt ||
                                      getPractitionerDisplayName(
                                        detailsPractitioner,
                                      )
                                    }
                                    className="h-28 w-28 rounded-full object-cover shadow-lg de:h-36 de:w-36"
                                    src={url}
                                  />
                                </div>
                              </motion.div>
                            );
                          })()}
                        {!detailsPractitioner.picture && (
                          <motion.div
                            className="mt-4 mb-4 flex h-28 w-28 items-center justify-center rounded-full bg-linear-to-br from-primary to-tertiary shadow-lg de:h-36 de:w-36"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              type: "spring",
                              damping: 20,
                              stiffness: 200,
                              delay: 0.05,
                            }}
                          >
                            <svg
                              className="h-14 w-14 text-white de:h-18 de:w-18"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                          </motion.div>
                        )}
                        <h2
                          id="details-modal-title"
                          className="font-bold text-dark text-[20px] leading-tight de:text-[24px]"
                        >
                          {getPractitionerDisplayName(detailsPractitioner)}
                        </h2>
                        {(getProfessionName(detailsPractitioner.profession) ||
                          detailsPractitioner.company) && (
                          <p className="mt-1 text-[14px] text-dark/70 de:text-[15px]">
                            {[
                              getProfessionName(detailsPractitioner.profession),
                              detailsPractitioner.company,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Content sections with staggered reveal */}
                    <div className="relative z-10 px-6 py-6 de:px-8 de:py-8">
                      <div className="flex flex-col gap-5">
                        {(getProfessionName(detailsPractitioner.profession) ||
                          detailsPractitioner.company ||
                          detailsPractitioner.website) && (
                          <motion.section
                            className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1, duration: 0.3 }}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              {t("detailAbout")}
                            </p>
                            <div className="mt-2 flex flex-col gap-1 text-[15px] text-dark/90">
                              {getProfessionName(
                                detailsPractitioner.profession,
                              ) && (
                                <span>
                                  {getProfessionName(
                                    detailsPractitioner.profession,
                                  )}
                                </span>
                              )}
                              {detailsPractitioner.company && (
                                <span>{detailsPractitioner.company}</span>
                              )}
                              {detailsPractitioner.website &&
                                (() => {
                                  const url =
                                    detailsPractitioner.website.toLowerCase();
                                  const href = url.startsWith("http")
                                    ? url
                                    : `https://${url}`;
                                  return (
                                    <a
                                      className="text-primary transition-opacity hover:opacity-80"
                                      href={href}
                                      rel="noopener noreferrer"
                                      target="_blank"
                                    >
                                      {url}
                                    </a>
                                  );
                                })()}
                            </div>
                          </motion.section>
                        )}
                        {(detailsPractitioner.email ||
                          detailsPractitioner.phoneNumber) && (
                          <motion.section
                            className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2, duration: 0.3 }}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              {t("detailContact")}
                            </p>
                            <div className="mt-2 flex flex-col gap-1 text-[15px] text-dark/90">
                              {detailsPractitioner.email && (
                                <a
                                  className={twMerge(
                                    "group flex items-center gap-3 rounded-xl py-2.5 pl-3 pr-2",
                                    "text-primary transition-colors hover:bg-primary/10",
                                  )}
                                  href={`mailto:${detailsPractitioner.email}`}
                                >
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <svg
                                      className="h-4 w-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                      aria-hidden
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                      />
                                    </svg>
                                  </span>
                                  <span className="break-all">
                                    {detailsPractitioner.email}
                                  </span>
                                </a>
                              )}
                              {detailsPractitioner.phoneNumber && (
                                <a
                                  className={twMerge(
                                    "group flex items-center gap-3 rounded-xl py-2.5 pl-3 pr-2",
                                    "text-primary transition-colors hover:bg-primary/10",
                                  )}
                                  href={`tel:${detailsPractitioner.phoneNumber}`}
                                >
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <svg
                                      className="h-4 w-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                      aria-hidden
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                      />
                                    </svg>
                                  </span>
                                  <span>{detailsPractitioner.phoneNumber}</span>
                                </a>
                              )}
                            </div>
                          </motion.section>
                        )}
                        {(detailsPractitioner.streetName ||
                          detailsPractitioner.houseNumber ||
                          detailsPractitioner.postalCode ||
                          detailsPractitioner.city) && (
                          <motion.section
                            className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.25, duration: 0.3 }}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              {t("detailAddress")}
                            </p>
                            <p className="mt-2 text-[15px] text-dark/90">
                              {[
                                detailsPractitioner.streetName,
                                detailsPractitioner.houseNumber,
                                detailsPractitioner.postalCode,
                                detailsPractitioner.city,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                          </motion.section>
                        )}
                        {getRelationNames(detailsPractitioner.formsOfTherapy)
                          .length > 0 && (
                          <motion.section
                            className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3, duration: 0.3 }}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              {t("detailFormsOfTherapy")}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {getRelationNames(
                                detailsPractitioner.formsOfTherapy,
                              ).map((name) => (
                                <span
                                  key={name}
                                  className="rounded-full bg-primary/15 px-3 py-1 text-[13px] font-medium text-primary"
                                >
                                  {name}
                                </span>
                              ))}
                            </div>
                          </motion.section>
                        )}
                        {getRelationNames(detailsPractitioner.languages)
                          .length > 0 && (
                          <motion.section
                            className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.35, duration: 0.3 }}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              {t("detailLanguages")}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {getRelationNames(
                                detailsPractitioner.languages,
                              ).map((name) => (
                                <span
                                  key={name}
                                  className="rounded-full bg-tertiary/20 px-3 py-1 text-[13px] font-medium text-dark/90"
                                >
                                  {name}
                                </span>
                              ))}
                            </div>
                          </motion.section>
                        )}
                        {getRelationNames(detailsPractitioner.treatments)
                          .length > 0 && (
                          <motion.section
                            className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4, duration: 0.3 }}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              {t("detailTreatments")}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {getRelationNames(
                                detailsPractitioner.treatments,
                              ).map((name) => (
                                <span
                                  key={name}
                                  className="rounded-full bg-primary/10 px-3 py-1 text-[13px] text-dark/90"
                                >
                                  {name}
                                </span>
                              ))}
                            </div>
                          </motion.section>
                        )}
                        {getWaitingTimeName(
                          detailsPractitioner.waitingTime ?? undefined,
                          waitingTimeOptions,
                        ) && (
                          <motion.section
                            className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.45, duration: 0.3 }}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              {t("detailWaitingTime")}
                            </p>
                            <p className="mt-2 text-[15px] text-dark/90">
                              {getWaitingTimeName(
                                detailsPractitioner.waitingTime ?? undefined,
                                waitingTimeOptions,
                              )}
                            </p>
                          </motion.section>
                        )}
                        {detailsPractitioner.cv &&
                          (() => {
                            const cvMedia =
                              typeof detailsPractitioner.cv === "object" &&
                              detailsPractitioner.cv !== null
                                ? detailsPractitioner.cv
                                : null;
                            const { url } = getMediaUrlAndAlt(cvMedia);
                            if (!url) return null;
                            return (
                              <motion.section
                                className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5, duration: 0.3 }}
                              >
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                                  {t("detailCv")}
                                </p>
                                <a
                                  className="mt-2 inline-flex items-center gap-2 text-[15px] text-primary transition-opacity hover:opacity-80"
                                  href={url}
                                  rel="noopener noreferrer"
                                  target="_blank"
                                >
                                  <svg
                                    className="h-5 w-5 shrink-0 text-primary"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                    />
                                  </svg>
                                  {t("detailCv")} (PDF)
                                </a>
                              </motion.section>
                            );
                          })()}
                        {getProfileTextPlain(
                          detailsPractitioner.profileText,
                        ) && (
                          <motion.section
                            className="rounded-2xl border border-primary/10 bg-secondary/10 p-4 de:p-5"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.55, duration: 0.3 }}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              {t("detailProfile")}
                            </p>
                            <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-dark/90">
                              {getProfileTextPlain(
                                detailsPractitioner.profileText,
                              )}
                            </p>
                          </motion.section>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Questionnaire modal (full screen) */}
            <AnimatePresence>
              {modalOpen && (
                <motion.div
                  className="fixed inset-0 z-[1000] flex flex-col overflow-hidden bg-white"
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="questionnaire-title"
                >
                  {/* Full-screen panel: pure white, animated background */}
                  <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
                    {/* Animated gradient background */}
                    <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/10 via-tertiary/5 to-transparent" />
                    {/* Floating particles */}
                    {[0, 1, 2, 3].map((i) => (
                      <motion.div
                        key={i}
                        className="pointer-events-none absolute h-2 w-2 rounded-full bg-primary/20"
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{
                          opacity: [0, 1, 0],
                          scale: [0, 1, 0],
                          x: [0, (i % 2 === 0 ? 1 : -1) * (20 + i * 15)],
                          y: [0, (i < 2 ? 1 : -1) * (15 + i * 12)],
                        }}
                        transition={{
                          duration: 4 + i * 0.5,
                          repeat: Infinity,
                          delay: i * 0.6,
                        }}
                        style={{
                          top: `${18 + i * 20}%`,
                          left: `${20 + ((i * 17) % 50)}%`,
                        }}
                      />
                    ))}
                    {/* Modal header */}
                    <header className="relative z-10 flex shrink-0 items-center justify-between px-6 pt-8 pb-4 de:px-10 de:pt-10">
                      <div className="flex items-center gap-4">
                        {step > 1 ? (
                          <motion.button
                            className={twMerge(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-dark/60",
                              "transition-colors hover:bg-gray-100 hover:text-dark",
                            )}
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => setStep((s) => s - 1)}
                            type="button"
                            aria-label={t("previous")}
                          >
                            <svg
                              className="h-6 w-6"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                              />
                            </svg>
                          </motion.button>
                        ) : null}
                        <motion.div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-tertiary shadow-lg shadow-primary/25"
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 200,
                            damping: 15,
                            delay: 0.1,
                          }}
                        >
                          <svg
                            className="h-6 w-6 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                            />
                          </svg>
                        </motion.div>
                        <h2
                          id="questionnaire-title"
                          className="font-bold text-primary text-[18px] de:text-[20px]"
                        >
                          {t("questionnaireTitle")}
                        </h2>
                      </div>
                      <motion.button
                        className={twMerge(
                          "flex h-10 w-10 items-center justify-center rounded-full text-dark/60",
                          "transition-colors hover:bg-gray-100 hover:text-dark",
                        )}
                        whileHover={{ scale: 1.1, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setModalOpen(false)}
                        type="button"
                        aria-label={t("closeQuestionnaire")}
                      >
                        <svg
                          className="h-6 w-6"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </motion.button>
                    </header>

                    {/* Main content + timeline row */}
                    <div className="relative flex min-h-0 flex-1">
                      {/* Questionnaire steps (scrollable) */}
                      <div className="min-h-0 flex-1 overflow-y-auto">
                        <div className="mx-auto w-full max-w-2xl flex flex-col gap-8 px-6 py-8 de:px-10 de:py-12">
                          <motion.div
                            className="flex items-center justify-center gap-2 text-[14px] text-dark/60"
                            key={`step-indicator-${step}`}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.25 }}
                          >
                            <span className="font-medium text-primary">
                              {t("step")} {step} {t("of")} {TOTAL_STEPS}
                            </span>
                          </motion.div>
                          <motion.h3
                            className="text-center font-bold text-dark text-[20px] de:text-[22px]"
                            key={`step-title-${step}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.05 }}
                          >
                            {stepLabels[step - 1]}
                          </motion.h3>

                          {step === 1 && (
                            <motion.div
                              className="flex flex-wrap justify-center gap-3"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: 0.1 }}
                            >
                              {formsOfTherapyCategoryOptions.map((option) => (
                                <label
                                  className={twMerge(
                                    "cursor-pointer rounded-xl border px-4 py-3 text-[16px] transition-all",
                                    form.formsOfTherapyCategories.includes(
                                      option.id,
                                    )
                                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                                      : "border-gray-200 bg-white text-dark hover:border-primary/40 hover:bg-gray-50",
                                  )}
                                  key={option.id}
                                >
                                  <input
                                    className="sr-only"
                                    type="checkbox"
                                    checked={form.formsOfTherapyCategories.includes(
                                      option.id,
                                    )}
                                    onChange={() =>
                                      handleMultiSelect(
                                        "formsOfTherapyCategories",
                                        option.id,
                                      )
                                    }
                                  />
                                  {option.name}
                                </label>
                              ))}
                            </motion.div>
                          )}

                          {step === 2 && (
                            <motion.div
                              className="flex flex-wrap justify-center gap-3"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: 0.1 }}
                            >
                              {languagesOptions.map((option) => (
                                <label
                                  className={twMerge(
                                    "cursor-pointer rounded-xl border px-4 py-3 text-[16px] transition-all",
                                    form.languages.includes(option.id)
                                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                                      : "border-gray-200 bg-white text-dark hover:border-primary/40 hover:bg-gray-50",
                                  )}
                                  key={option.id}
                                >
                                  <input
                                    className="sr-only"
                                    type="checkbox"
                                    checked={form.languages.includes(option.id)}
                                    onChange={() =>
                                      handleMultiSelect("languages", option.id)
                                    }
                                  />
                                  {option.name}
                                </label>
                              ))}
                            </motion.div>
                          )}

                          {step === 3 && (
                            <motion.div
                              className="flex flex-wrap justify-center gap-3"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: 0.1 }}
                            >
                              {treatmentsOptions.map((option) => (
                                <label
                                  className={twMerge(
                                    "cursor-pointer rounded-xl border px-4 py-3 text-[16px] transition-all",
                                    form.treatments.includes(option.id)
                                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                                      : "border-gray-200 bg-white text-dark hover:border-primary/40 hover:bg-gray-50",
                                  )}
                                  key={option.id}
                                >
                                  <input
                                    className="sr-only"
                                    type="checkbox"
                                    checked={form.treatments.includes(
                                      option.id,
                                    )}
                                    onChange={() =>
                                      handleMultiSelect("treatments", option.id)
                                    }
                                  />
                                  {option.name}
                                </label>
                              ))}
                            </motion.div>
                          )}

                          {step === 4 && (
                            <motion.div
                              className="flex flex-wrap justify-center gap-3"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: 0.1 }}
                            >
                              {waitingTimeOptions.map((option) => (
                                <label
                                  className={twMerge(
                                    "cursor-pointer rounded-xl border px-4 py-3 text-[16px] transition-all",
                                    form.waitingTime === option.numDays
                                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                                      : "border-gray-200 bg-white text-dark hover:border-primary/40 hover:bg-gray-50",
                                  )}
                                  key={option.id}
                                >
                                  <input
                                    className="sr-only"
                                    type="radio"
                                    name="waitingTime"
                                    checked={
                                      form.waitingTime === option.numDays
                                    }
                                    onChange={() =>
                                      setForm((prev) => ({
                                        ...prev,
                                        waitingTime: option.numDays,
                                      }))
                                    }
                                  />
                                  {option.name}
                                </label>
                              ))}
                            </motion.div>
                          )}

                          {step === 5 && (
                            <motion.div
                              className="flex flex-col items-center"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: 0.1 }}
                            >
                              <input
                                className={twMerge(
                                  "w-full max-w-sm rounded-xl border px-4 py-3 text-[16px] text-dark",
                                  "transition-shadow focus:outline-none focus:ring-2",
                                  form.postalCode.trim().length > 0 &&
                                    !isValidDutchPostalCode(form.postalCode)
                                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                                    : "border-gray-200 focus:border-primary/50 focus:ring-primary/20",
                                )}
                                type="text"
                                placeholder={t("postalCodePlaceholder")}
                                value={form.postalCode}
                                onChange={(e) =>
                                  setForm((prev) => ({
                                    ...prev,
                                    postalCode: e.target.value,
                                  }))
                                }
                                aria-invalid={
                                  form.postalCode.trim().length > 0 &&
                                  !isValidDutchPostalCode(form.postalCode)
                                }
                                aria-describedby={
                                  form.postalCode.trim().length > 0 &&
                                  !isValidDutchPostalCode(form.postalCode)
                                    ? "postal-code-error"
                                    : undefined
                                }
                              />
                              {form.postalCode.trim().length > 0 &&
                                !isValidDutchPostalCode(form.postalCode) && (
                                  <p
                                    id="postal-code-error"
                                    className="mt-2 w-full text-center text-[13px] text-red-600"
                                    role="alert"
                                  >
                                    {t("postalCodeInvalid")}
                                  </p>
                                )}
                            </motion.div>
                          )}

                          <div className="mt-auto flex flex-col items-center gap-4 pt-4">
                            <div className="flex flex-wrap justify-center gap-4">
                              {step > 1 ? (
                                <motion.button
                                  className={twMerge(
                                    "rounded-xl border border-primary px-6 py-3 font-semibold text-primary text-[15px]",
                                    "transition-opacity hover:opacity-90",
                                  )}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => setStep((s) => s - 1)}
                                  type="button"
                                >
                                  {t("previous")}
                                </motion.button>
                              ) : null}
                              {step < TOTAL_STEPS ? (
                                <motion.button
                                  className={twMerge(
                                    "rounded-xl bg-primary px-6 py-3 font-semibold text-white text-[15px]",
                                    "transition-opacity hover:opacity-95 shadow-md shadow-primary/20",
                                  )}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => setStep((s) => s + 1)}
                                  type="button"
                                >
                                  {canProceedFromCurrentStep
                                    ? t("next")
                                    : t("skip")}
                                </motion.button>
                              ) : (
                                <motion.button
                                  className={twMerge(
                                    "rounded-xl bg-primary px-6 py-3 font-semibold text-white text-[15px]",
                                    "shadow-md shadow-primary/20 transition-opacity hover:opacity-95 disabled:opacity-60 disabled:cursor-not-allowed",
                                  )}
                                  disabled={
                                    !canProceedFromCurrentStep || isLoading
                                  }
                                  whileHover={
                                    canProceedFromCurrentStep && !isLoading
                                      ? { scale: 1.02 }
                                      : undefined
                                  }
                                  whileTap={
                                    canProceedFromCurrentStep && !isLoading
                                      ? { scale: 0.98 }
                                      : undefined
                                  }
                                  onClick={handleShowResults}
                                  type="button"
                                >
                                  {isLoading ? "..." : t("showResults")}
                                </motion.button>
                              )}
                            </div>
                            <motion.button
                              className={twMerge(
                                "w-fit rounded-xl border border-gray-200 px-6 py-3 font-semibold text-dark/70 text-[15px]",
                                "transition-colors hover:bg-gray-50",
                              )}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={handleStartOverQuestionnaire}
                              type="button"
                            >
                              {t("startOver")}
                            </motion.button>
                            {legalLinks.length > 0 && (
                              <nav
                                className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 pt-6 text-[12px] text-dark/70 xs:gap-y-1"
                                aria-label="Documenten"
                              >
                                {legalLinks.map((link, index) => (
                                  <React.Fragment key={index}>
                                    {index > 0 && (
                                      <span
                                        className="hidden text-dark/40 xs:inline"
                                        aria-hidden
                                      >
                                        |
                                      </span>
                                    )}
                                    <Link
                                      href={link.url}
                                      className="underline transition-colors hover:text-primary"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      {link.text}
                                    </Link>
                                  </React.Fragment>
                                ))}
                              </nav>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Vertical progress timeline (right sidebar) */}
                      <aside
                        className="relative z-10 hidden shrink-0 de:flex de:w-64 de:flex-col de:py-10 de:px-6 de:mr-8 xl:mr-16"
                        aria-label={t("step")}
                      >
                        <div className="relative flex flex-1 flex-col">
                          {/* Track: from first node center (40px) to last node center (360px), height 320px */}
                          <div
                            className="absolute left-[19px] top-10 h-[320px] w-0.5 rounded-full bg-gray-200/80"
                            aria-hidden
                          />
                          {/* Progress fill: starts at first node center, grows to current node center */}
                          <motion.div
                            className="absolute left-[19px] top-10 w-0.5 rounded-full bg-linear-to-b from-primary via-primary to-tertiary"
                            initial={{ height: 0 }}
                            animate={{
                              height: `${(step - 1) * 80}px`,
                            }}
                            transition={{
                              type: "tween",
                              duration: 0.5,
                              ease: [0.4, 0, 0.2, 1],
                            }}
                            aria-hidden
                          />
                          {stepLabels.map((label, i) => {
                            const stepNum = i + 1;
                            const isCompleted = step > stepNum;
                            const isCurrent = step === stepNum;
                            return (
                              <motion.div
                                className="relative flex h-20 min-h-20 items-center gap-4"
                                key={stepNum}
                                initial={{ opacity: 0, x: 6 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                  type: "tween",
                                  duration: 0.4,
                                  delay: 0.08 + i * 0.05,
                                  ease: [0.4, 0, 0.2, 1],
                                }}
                              >
                                <div className="relative z-10 flex shrink-0">
                                  <div
                                    className={twMerge(
                                      "flex h-10 w-10 items-center justify-center rounded-full text-[14px] font-bold",
                                      isCurrent &&
                                        "bg-linear-to-br from-primary to-tertiary text-white shadow-lg shadow-primary/25",
                                      isCompleted &&
                                        !isCurrent &&
                                        "bg-primary text-white",
                                      !isCompleted &&
                                        !isCurrent &&
                                        "border-2 border-gray-200 bg-white text-dark/40",
                                    )}
                                  >
                                    {isCompleted && !isCurrent ? (
                                      <svg
                                        className="h-5 w-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        aria-hidden
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2.5}
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                    ) : (
                                      stepNum
                                    )}
                                  </div>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <span
                                    className={twMerge(
                                      "block text-left text-[13px] font-medium leading-snug",
                                      isCurrent && "text-primary",
                                      isCompleted &&
                                        !isCurrent &&
                                        "text-dark/70",
                                      !isCompleted &&
                                        !isCurrent &&
                                        "text-dark/40",
                                    )}
                                  >
                                    {label}
                                  </span>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </aside>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>,
          document.body,
        )}
    </div>
  );
};

export default PractitionersClient;
