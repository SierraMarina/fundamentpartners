"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import type { RegisterFormData, VerwijzingAttachment } from "../../actions";
import { submitRegisterForm } from "../../actions";

const TOTAL_STEPS = 4;

function trim(s: string): string {
  return (s ?? "").trim();
}

function isValidBirthDate(value: string): boolean {
  const v = trim(value);
  if (!v) return false;
  const date = new Date(v);
  if (Number.isNaN(date.getTime())) return false;
  const year = date.getFullYear();
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return year >= 1900 && date.getTime() <= today.getTime();
}

function isStepComplete(step: number, form: RegisterFormData): boolean {
  if (step === 1) {
    return (
      trim(form.firstName).length > 0 &&
      trim(form.lastName).length > 0 &&
      isValidBirthDate(form.birthDate) &&
      trim(form.gender).length > 0 &&
      trim(form.maritalStatus).length > 0 &&
      trim(form.phone).length > 0 &&
      trim(form.email).length > 0
    );
  }
  if (step === 2) {
    return (
      trim(form.streetName).length > 0 &&
      trim(form.houseNumber).length > 0 &&
      trim(form.postalCode).length > 0 &&
      trim(form.city).length > 0 &&
      trim(form.country).length > 0
    );
  }
  if (step === 3) {
    return (
      trim(form.bsn).length > 0 &&
      trim(form.documentType).length > 0 &&
      trim(form.documentNumber).length > 0
    );
  }
  if (step === 4) {
    return (
      trim(form.gpLastName).length > 0 &&
      trim(form.practice).length > 0 &&
      trim(form.gpStreetName).length > 0 &&
      trim(form.gpHouseNumber).length > 0 &&
      trim(form.gpPostalCode).length > 0 &&
      trim(form.gpCity).length > 0 &&
      trim(form.gpCountry).length > 0
    );
  }
  return false;
}

const GENDER_OPTIONS = [
  "genderPreferNot",
  "genderMale",
  "genderFemale",
  "genderNonBinary",
] as const;

const MARITAL_STATUS_OPTIONS = [
  "maritalStatusSingle",
  "maritalStatusMarried",
  "maritalStatusPartnership",
  "maritalStatusDivorced",
  "maritalStatusWidowed",
] as const;

const DOCUMENT_TYPE_OPTIONS = [
  "documentTypeIdCard",
  "documentTypePassport",
] as const;

const initialForm: RegisterFormData = {
  firstName: "",
  middleName: "",
  lastName: "",
  initials: "",
  birthDate: "",
  gender: "",
  maritalStatus: "",
  phone: "",
  email: "",
  streetName: "",
  houseNumber: "",
  addition: "",
  postalCode: "",
  city: "",
  country: "",
  bsn: "",
  documentType: "",
  documentNumber: "",
  gpLastName: "",
  practice: "",
  gpStreetName: "",
  gpHouseNumber: "",
  gpAddition: "",
  gpPostalCode: "",
  gpCity: "",
  gpCountry: "",
};

const inputClass = twMerge(
  "rounded-xl border border-gray-200 px-4 py-3 text-[16px] text-dark",
  "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50",
);

const selectClass = twMerge(
  "w-full min-h-[52px] cursor-pointer appearance-none rounded-xl border border-gray-200",
  "bg-white py-3 pl-4 pr-11 text-[16px] text-dark",
  "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50",
  "transition-colors hover:border-gray-300",
);

const ChevronDown = () => (
  <svg
    className="h-5 w-5 shrink-0 text-dark/50"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 9l-7 7-7-7"
    />
  </svg>
);

type LegalLink = { text: string; url: string };

type RegisterClientProps = {
  legalLinks?: LegalLink[];
};

type CustomSelectOption = { value: string; label: string };

type CustomSelectProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: CustomSelectOption[];
  "aria-label": string;
};

const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  value,
  onChange,
  placeholder,
  options,
  "aria-label": ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((o) => o.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={twMerge(
          selectClass,
          "w-full text-left",
          open && "ring-2 ring-primary/20 border-primary/50",
        )}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span
          className={twMerge(
            "block truncate text-left",
            !value && "text-dark/50",
          )}
        >
          {displayLabel}
        </span>
      </button>
      <span
        className={twMerge(
          "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 transition-transform duration-200",
          open && "rotate-180",
        )}
        aria-hidden
      >
        <ChevronDown />
      </span>
      {open && (
        <ul
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-auto rounded-xl border border-gray-200 bg-white py-2 shadow-lg"
          role="listbox"
          aria-labelledby={id}
        >
          <li
            role="option"
            aria-selected={!value}
            className={twMerge(
              "cursor-pointer px-4 py-3 text-[16px] transition-colors",
              !value
                ? "bg-primary/10 font-medium text-primary"
                : "text-dark hover:bg-gray-50",
            )}
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
          >
            {placeholder}
          </li>
          {options.map((option) => {
            const isSelected = value === option.value;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                className={twMerge(
                  "cursor-pointer px-4 py-3 text-[16px] transition-colors",
                  isSelected
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-dark hover:bg-gray-50",
                )}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const RegisterClient: React.FC<RegisterClientProps> = ({ legalLinks = [] }) => {
  const t = useTranslations("register");
  const tHome = useTranslations("home");
  const homeHref = tHome("url");
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<RegisterFormData>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const verwijzingInputRef = useRef<HTMLInputElement>(null);

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.includes(",") ? result.split(",")[1] : result;
        resolve(base64 ?? "");
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const stepLabels = [
    t("sectionGeneral"),
    t("sectionAddress"),
    t("sectionIdentity"),
    t("sectionGp"),
  ];

  const update = (key: keyof RegisterFormData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const canProceed = useMemo(() => isStepComplete(step, form), [step, form]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setSubmitError(null);
    let attachment: VerwijzingAttachment | null = null;
    const file = verwijzingInputRef.current?.files?.[0];
    if (file && file.size > 0 && file.size <= 10 * 1024 * 1024) {
      try {
        const content = await fileToBase64(file);
        if (content) {
          attachment = { filename: file.name, content };
        }
      } catch {
        // Ignore read error; submit without attachment
      }
    }
    const result = await submitRegisterForm(form, attachment);
    setIsSubmitting(false);
    if (result.success) {
      setSubmitStatus("success");
    } else {
      setSubmitStatus("error");
      setSubmitError(result.error ?? t("error"));
    }
  };

  if (submitStatus === "success") {
    return (
      <section className="relative z-[45] flex min-h-screen flex-col overflow-hidden bg-white">
        <div
          className="pointer-events-none absolute inset-0 z-0 bg-linear-to-br from-primary/10 via-tertiary/5 to-transparent"
          aria-hidden
        />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12">
          <motion.div
            className="flex max-w-md flex-col items-center gap-6 rounded-2xl border border-primary/10 bg-white p-8 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/25"
              aria-hidden
            >
              <svg
                className="h-8 w-8"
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
            </div>
            <p className="text-center font-semibold text-primary text-[18px]">
              {t("success")}
            </p>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <div className="relative z-[45] flex min-h-screen flex-col overflow-hidden bg-white">
      {/* Background layer (same z-index pattern as practitioners form) */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-tertiary/5 to-transparent" />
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
      </div>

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
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </motion.div>
          <h2 className="font-bold text-primary text-[18px] de:text-[20px]">
            {t("title")}
          </h2>
        </div>
        <Link
          className={twMerge(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-dark/60",
            "transition-colors hover:bg-gray-100 hover:text-dark",
          )}
          href={homeHref}
          aria-label={t("close")}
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </Link>
      </header>

      <div className="relative z-10 flex min-h-0 flex-1">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 py-8 de:max-w-2xl de:px-10 de:py-12">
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

            {submitStatus === "error" && (
              <p className="text-center text-[14px] text-red-600" role="alert">
                {submitError}
              </p>
            )}

            {/* Step 1: Algemene gegevens */}
            {step === 1 && (
              <motion.div
                className="flex flex-col gap-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <div className="grid grid-cols-1 gap-6">
                  <motion.div
                    className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white/60 p-5 shadow-sm de:p-6"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.15 }}
                  >
                    <span className="text-[12px] font-semibold uppercase tracking-wider text-primary/80">
                      {t("sectionName")}
                    </span>
                    <div className="grid grid-cols-1 gap-3 de:grid-cols-2">
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("firstName")}
                        value={form.firstName}
                        onChange={(e) => update("firstName", e.target.value)}
                      />
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("middleName")}
                        value={form.middleName ?? ""}
                        onChange={(e) => update("middleName", e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 de:grid-cols-[7fr_3fr]">
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("lastName")}
                        value={form.lastName}
                        onChange={(e) => update("lastName", e.target.value)}
                      />
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("initials")}
                        value={form.initials}
                        onChange={(e) => update("initials", e.target.value)}
                      />
                    </div>
                  </motion.div>
                  <motion.div
                    className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white/60 p-5 shadow-sm de:p-6"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.18 }}
                  >
                    <span className="text-[12px] font-semibold uppercase tracking-wider text-primary/80">
                      {t("birthDate")}
                    </span>
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="date"
                      value={form.birthDate}
                      onChange={(e) => update("birthDate", e.target.value)}
                      aria-label={t("birthDate")}
                    />
                  </motion.div>
                  <motion.div
                    className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white/60 p-5 shadow-sm de:p-6"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                  >
                    <span className="text-[12px] font-semibold uppercase tracking-wider text-primary/80">
                      {t("sectionPersonalContact")}
                    </span>
                    <CustomSelect
                      id="register-gender"
                      value={form.gender}
                      onChange={(v) => update("gender", v)}
                      placeholder={t("gender")}
                      aria-label={t("gender")}
                      options={GENDER_OPTIONS.map((key) => ({
                        value: t(key),
                        label: t(key),
                      }))}
                    />
                    <CustomSelect
                      id="register-marital-status"
                      value={form.maritalStatus}
                      onChange={(v) => update("maritalStatus", v)}
                      placeholder={t("maritalStatus")}
                      aria-label={t("maritalStatus")}
                      options={MARITAL_STATUS_OPTIONS.map((key) => ({
                        value: t(key),
                        label: t(key),
                      }))}
                    />
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="tel"
                      placeholder={t("phone")}
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                    />
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="email"
                      placeholder={t("email")}
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                    />
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Adresgegevens */}
            {step === 2 && (
              <motion.div
                className="flex flex-col gap-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <motion.div
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white/60 p-5 shadow-sm de:p-6"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 }}
                >
                  <div className="flex flex-col gap-4">
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="text"
                      placeholder={t("streetName")}
                      value={form.streetName}
                      onChange={(e) => update("streetName", e.target.value)}
                    />
                    <div className="grid grid-cols-1 gap-4 xs:grid-cols-2">
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("houseNumber")}
                        value={form.houseNumber}
                        onChange={(e) => update("houseNumber", e.target.value)}
                      />
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("addition")}
                        value={form.addition ?? ""}
                        onChange={(e) => update("addition", e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("postalCode")}
                        value={form.postalCode}
                        onChange={(e) => update("postalCode", e.target.value)}
                      />
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("city")}
                        value={form.city}
                        onChange={(e) => update("city", e.target.value)}
                      />
                    </div>
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="text"
                      placeholder={t("country")}
                      value={form.country}
                      onChange={(e) => update("country", e.target.value)}
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Step 3: Identiteitsgegevens */}
            {step === 3 && (
              <motion.div
                className="flex flex-col gap-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <div className="grid grid-cols-1 gap-6">
                  <motion.div
                    className="rounded-2xl border border-gray-100 bg-white/60 p-5 shadow-sm de:p-6"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.15 }}
                  >
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="text"
                      placeholder={t("bsn")}
                      value={form.bsn}
                      onChange={(e) => update("bsn", e.target.value)}
                    />
                  </motion.div>
                  <motion.div
                    className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white/60 p-5 shadow-sm de:p-6"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                  >
                    <CustomSelect
                      id="register-document-type"
                      value={form.documentType}
                      onChange={(v) => update("documentType", v)}
                      placeholder={t("documentType")}
                      aria-label={t("documentType")}
                      options={DOCUMENT_TYPE_OPTIONS.map((key) => ({
                        value: t(key),
                        label: t(key),
                      }))}
                    />
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="text"
                      placeholder={t("documentNumber")}
                      value={form.documentNumber}
                      onChange={(e) => update("documentNumber", e.target.value)}
                    />
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Huisarts */}
            {step === 4 && (
              <motion.div
                className="flex flex-col gap-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <div className="grid grid-cols-1 gap-6">
                  <motion.div
                    className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white/60 p-5 shadow-sm de:p-6"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.15 }}
                  >
                    <span className="text-[12px] font-semibold uppercase tracking-wider text-primary/80">
                      {t("sectionGp")}
                    </span>
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="text"
                      placeholder={t("gpLastName")}
                      value={form.gpLastName}
                      onChange={(e) => update("gpLastName", e.target.value)}
                    />
                    <input
                      className={twMerge(inputClass, "w-full")}
                      type="text"
                      placeholder={t("practice")}
                      value={form.practice}
                      onChange={(e) => update("practice", e.target.value)}
                    />
                    <div className="flex flex-col gap-1">
                      <span className="text-[12px] font-medium text-dark/80">
                        {t("verwijzingUpload")}
                      </span>
                      <input
                        ref={verwijzingInputRef}
                        className={twMerge(
                          inputClass,
                          "w-full file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-[14px] file:font-medium file:text-primary",
                        )}
                        type="file"
                        accept=".pdf,image/jpeg,image/png,image/webp"
                        aria-label={t("verwijzingUpload")}
                      />
                    </div>
                  </motion.div>
                  <motion.div
                    className="overflow-hidden rounded-2xl border border-gray-100 bg-white/60 p-5 shadow-sm de:p-6"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                  >
                    <span className="mb-3 block text-[12px] font-semibold uppercase tracking-wider text-primary/80">
                      {t("sectionPracticeAddress")}
                    </span>
                    <div className="flex flex-col gap-4">
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("streetName")}
                        value={form.gpStreetName}
                        onChange={(e) => update("gpStreetName", e.target.value)}
                      />
                      <div className="grid grid-cols-1 gap-4 xs:grid-cols-2">
                        <input
                          className={twMerge(inputClass, "w-full")}
                          type="text"
                          placeholder={t("houseNumber")}
                          value={form.gpHouseNumber}
                          onChange={(e) =>
                            update("gpHouseNumber", e.target.value)
                          }
                        />
                        <input
                          className={twMerge(inputClass, "w-full")}
                          type="text"
                          placeholder={t("addition")}
                          value={form.gpAddition ?? ""}
                          onChange={(e) => update("gpAddition", e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-4">
                        <input
                          className={twMerge(inputClass, "w-full")}
                          type="text"
                          placeholder={t("postalCode")}
                          value={form.gpPostalCode}
                          onChange={(e) =>
                            update("gpPostalCode", e.target.value)
                          }
                        />
                        <input
                          className={twMerge(inputClass, "w-full")}
                          type="text"
                          placeholder={t("city")}
                          value={form.gpCity}
                          onChange={(e) => update("gpCity", e.target.value)}
                        />
                      </div>
                      <input
                        className={twMerge(inputClass, "w-full")}
                        type="text"
                        placeholder={t("country")}
                        value={form.gpCountry}
                        onChange={(e) => update("gpCountry", e.target.value)}
                      />
                    </div>
                  </motion.div>
                </div>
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
                      "shadow-md shadow-primary/20 transition-opacity",
                      canProceed
                        ? "hover:opacity-95"
                        : "cursor-not-allowed opacity-60",
                    )}
                    disabled={!canProceed}
                    whileHover={canProceed ? { scale: 1.02 } : undefined}
                    whileTap={canProceed ? { scale: 0.98 } : undefined}
                    onClick={() => setStep((s) => s + 1)}
                    type="button"
                  >
                    {t("next")}
                  </motion.button>
                ) : (
                  <motion.button
                    className={twMerge(
                      "rounded-xl bg-primary px-6 py-3 font-semibold text-white text-[15px]",
                      "shadow-md shadow-primary/20 transition-opacity",
                      canProceed && !isSubmitting
                        ? "hover:opacity-95"
                        : "cursor-not-allowed opacity-60",
                    )}
                    disabled={!canProceed || isSubmitting}
                    whileHover={
                      canProceed && !isSubmitting ? { scale: 1.02 } : undefined
                    }
                    whileTap={
                      canProceed && !isSubmitting ? { scale: 0.98 } : undefined
                    }
                    onClick={handleSubmit}
                    type="button"
                  >
                    {isSubmitting ? t("submitting") : t("submit")}
                  </motion.button>
                )}
              </div>
            </div>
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

        {/* Right sidebar: step timeline (desktop) */}
        <aside
          className="relative z-10 hidden shrink-0 de:flex de:w-64 de:flex-col de:py-10 de:px-6 de:mr-8 xl:mr-16"
          aria-label={t("step")}
        >
          <div className="relative flex flex-1 flex-col">
            {/* Line runs from circle 1 to circle 4 only (not under the check icon) */}
            <div
              className="absolute left-[19px] top-10 h-[320px] w-0.5 rounded-full bg-gray-200/80"
              aria-hidden
            />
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
                <div
                  className="relative flex h-20 min-h-20 items-center gap-4"
                  key={stepNum}
                >
                  <div className="relative z-10 flex shrink-0">
                    <div
                      className={twMerge(
                        "flex h-10 w-10 items-center justify-center rounded-full text-[14px] font-bold",
                        isCurrent &&
                          "bg-linear-to-br from-primary to-tertiary text-white shadow-lg shadow-primary/25",
                        isCompleted && !isCurrent && "bg-primary text-white",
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
                  <span
                    className={twMerge(
                      "block text-left text-[13px] font-medium leading-snug",
                      isCurrent && "text-primary",
                      isCompleted && !isCurrent && "text-dark/70",
                      !isCompleted && !isCurrent && "text-dark/40",
                    )}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
            {/* Fifth circle: end marker (check icon) – only lit after submit */}
            <div className="relative flex h-20 min-h-20 items-center gap-4">
              <div className="relative z-10 flex shrink-0">
                <div
                  className={twMerge(
                    "flex h-10 w-10 items-center justify-center rounded-full",
                    "border-2 border-gray-200 bg-white text-dark/40",
                  )}
                >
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
                </div>
              </div>
              <span className="block text-left text-[13px] font-medium leading-snug text-dark/40">
                {t("end")}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default RegisterClient;
