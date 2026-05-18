import { getLocale } from "next-intl/server";
import { draftMode } from "next/headers";
import { twMerge } from "tailwind-merge";
import {
  ButtonLink,
  HeadingWithIcon,
  type ButtonLinkProps,
} from "@/components";
import type { LocaleOption, RawUrl } from "@/types";
import {
  getCachedGlobal,
  getCachedGlobals,
  getGlobal,
  getGlobals,
} from "@/utils/server";
import { getUrl, processText } from "@/utils";

const Hero = async () => {
  const draft = await draftMode();
  const locale = (await getLocale()) as LocaleOption;
  const isDraft = draft.isEnabled;
  const [hero, globals] = await Promise.all([
    isDraft
      ? getGlobal("hero", locale, true)
      : getCachedGlobal("hero", locale)(),
    isDraft ? getGlobals(locale, true) : getCachedGlobals(locale)(),
  ]);

  if (!hero) {
    return null;
  }

  const globalsForUrl = { ...globals, hero };
  const buttonUrl = getUrl(hero.button as RawUrl, globalsForUrl);
  const button2Url =
    hero.button2 && hero.showButton2
      ? getUrl(hero.button2 as RawUrl, globalsForUrl)
      : undefined;

  return (
    <section className={twMerge("relative w-full overflow-visible")}>
      {/* Decorative square (left) - xl and up */}
      <div
        className={twMerge(
          "absolute top-20 -translate-y-1/2 -z-10 hidden",
          "xl:block xl:-left-70 xl:w-[700px] xl:h-[700px]",
          "xl:rounded-[80px] xl:bg-tertiary/10 xl:-rotate-12",
        )}
      />

      {/* Container */}
      <div
        className={twMerge(
          "relative flex flex-col",
          "w-5/6 max-w-7xl mx-auto pt-18 de:pt-24 de:pb-24",
          "de:flex-row de:items-center de:justify-end de:min-h-[600px] de:py-32",
        )}
      >
        {/* Content container - right side */}
        <div
          className={twMerge(
            "relative flex flex-col gap-6",
            "w-full max-w-2xl text-right de:text-left",
            "de:max-w-xl de:ml-auto",
          )}
        >
          {/* Decorative square - positioned relative to content */}
          <div
            className={twMerge(
              "absolute w-[550px] h-[550px] rounded-[80px]",
              "bg-primary/20 rotate-12",
              "-top-48 -left-92 -z-10",
              "de:w-[800px] de:h-[800px] de:rounded-[120px]",
              "de:-top-88 de:-right-32 de:left-auto",
            )}
          />

          {/* Heading */}
          <HeadingWithIcon
            className={twMerge("de:justify-start mt-12")}
            icon={hero.heading?.icon}
          >
            <h2 className="text-primary">{processText(hero.heading.text)}</h2>
          </HeadingWithIcon>

          {/* Paragraph */}
          {hero.paragraph?.text && (
            <p className="text-primary/90">
              {processText(hero.paragraph.text)}
            </p>
          )}

          {/* Buttons */}
          {(buttonUrl || (hero.showButton2 && hero.button2 && button2Url)) && (
            <div
              className={twMerge(
                "flex flex-wrap items-center justify-end gap-4 w-fit pt-2",
                "ml-auto de:ml-0 de:justify-start",
              )}
            >
              {buttonUrl && hero.button?.text && (
                <ButtonLink
                  variant={hero.button.variant as ButtonLinkProps["variant"]}
                  href={buttonUrl}
                  target={hero.button.newTab === true ? "_blank" : "_self"}
                >
                  {hero.button.text}
                </ButtonLink>
              )}

              {hero.showButton2 &&
                hero.button2 &&
                button2Url &&
                hero.button2.text && (
                  <ButtonLink
                    variant={hero.button2.variant as ButtonLinkProps["variant"]}
                    href={button2Url}
                    target={hero.button2.newTab === true ? "_blank" : "_self"}
                  >
                    {hero.button2.text}
                  </ButtonLink>
                )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
