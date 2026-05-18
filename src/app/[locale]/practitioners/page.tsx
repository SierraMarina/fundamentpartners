import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { draftMode } from "next/headers";
import { PageWrapper, PreviewListener } from "@/components";
import { LOCALES } from "@/constants";
import type { LocaleOption } from "@/types";
import { getMetadata } from "@/utils/metadata";
import { getCachedGlobal, getGlobal } from "@/utils/server";
import { Practitioners } from "./_ui";

type LegalLink = { text: string; url: string };

const PractitionersPage = async () => {
  const draft = await draftMode();
  const locale = (await getLocale()) as LocaleOption;
  const [_practitionersPage, legalLinksGlobal] = await Promise.all([
    draft.isEnabled
      ? getGlobal("practitioners-page", locale)
      : getCachedGlobal("practitioners-page", locale)(),
    draft.isEnabled
      ? getGlobal("legal-documents", locale)
      : getCachedGlobal("legal-documents", locale)(),
  ]);
  const legalLinks =
    legalLinksGlobal &&
    typeof legalLinksGlobal === "object" &&
    "links" in legalLinksGlobal &&
    Array.isArray((legalLinksGlobal as { links: unknown }).links)
      ? (
          legalLinksGlobal as {
            links: Array<{ text?: string | null; url?: string | null }>;
          }
        ).links
          .filter(
            (link): link is { text: string; url: string } =>
              typeof link?.url === "string" &&
              link.url.length > 0 &&
              typeof link?.text === "string",
          )
          .map((link) => ({ text: link.text, url: link.url }))
      : [];

  return (
    <PageWrapper currentPage="practitioners">
      <main>
        {draft.isEnabled && <PreviewListener />}
        <Practitioners legalLinks={legalLinks} />
      </main>
    </PageWrapper>
  );
};

export default PractitionersPage;

export const revalidate = 3600;

export const generateMetadata = async (): Promise<Metadata> => {
  const locale = (await getLocale()) as LocaleOption;
  const practitionersPage = await getCachedGlobal(
    "practitioners-page",
    locale,
  )();
  const practitionersT = await getTranslations("practitioners");
  const metadata = await getMetadata({
    doc: practitionersPage,
    locale,
  });

  if (!metadata.title) {
    return {
      ...metadata,
      title: practitionersT("title"),
      openGraph: {
        ...metadata.openGraph,
        title: practitionersT("title"),
      },
    };
  }

  return metadata;
};

export const generateStaticParams = async () => {
  return LOCALES.map((locale) => ({ locale }));
};
