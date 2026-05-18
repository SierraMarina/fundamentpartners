import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { draftMode } from "next/headers";
import { PageWrapper, PreviewListener } from "@/components";
import { LOCALES } from "@/constants";
import type { LocaleOption } from "@/types";
import { getMetadata } from "@/utils/metadata";
import { getCachedGlobal, getGlobal } from "@/utils/server";
import Register from "./_ui";

const RegisterPageRoute = async () => {
  const draft = await draftMode();
  const locale = (await getLocale()) as LocaleOption;
  const [_registerPage, legalLinksGlobal] = await Promise.all([
    draft.isEnabled
      ? getGlobal("register-page", locale)
      : getCachedGlobal("register-page", locale)(),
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
    <PageWrapper currentPage="register">
      <main>
        {draft.isEnabled && <PreviewListener />}
        <Register legalLinks={legalLinks} />
      </main>
    </PageWrapper>
  );
};

export default RegisterPageRoute;

export const revalidate = 3600;

export const generateMetadata = async (): Promise<Metadata> => {
  const locale = (await getLocale()) as LocaleOption;
  const registerPage = await getCachedGlobal("register-page", locale)();
  const registerT = await getTranslations("register");
  const metadata = await getMetadata({
    doc: registerPage,
    locale,
  });

  const title = metadata.title ?? registerT("title");
  const openGraphTitle = metadata.openGraph?.title ?? title;

  return {
    ...metadata,
    title,
    robots: "noindex, nofollow",
    openGraph: metadata.openGraph
      ? { ...metadata.openGraph, title: openGraphTitle }
      : { title: openGraphTitle },
  };
};

export const generateStaticParams = async () => {
  return LOCALES.map((locale) => ({ locale: locale as string }));
};
