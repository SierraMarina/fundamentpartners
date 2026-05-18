import React from "react";
import { twMerge } from "tailwind-merge";
import {
  ButtonLink,
  type ButtonLinkProps,
  HeadingWithIcon,
} from "@/components";
import RichTextRenderer from "@/components/RichTextRenderer";
import type { TextBlock } from "@/payload-types";
import type { Globals, RawUrl } from "@/types";
import { getPaddingClasses, getUrl, processText } from "@/utils";

const Text: React.FC<TextBlock & { id?: string; globals: Globals }> = (
  props,
) => {
  const {
    showSubheading,
    subheading,
    showHeading,
    heading,
    text,
    showButton,
    button,
    centered,
    width,
    paddingTop,
    paddingBottom,
    hidden,
    id,
    globals,
  } = props as TextBlock & {
    id?: string;
    globals: Globals;
    showButton?: boolean | null;
    button?: unknown;
  };
  const buttonUrl = showButton ? getUrl(button as RawUrl, globals) : undefined;

  const getMaxWidthClass = () => {
    switch (width) {
      case "small":
        return "max-w-3xl";
      case "medium":
        return "max-w-5xl";
      case "large":
        return "max-w-7xl";
      default:
        return "max-w-5xl";
    }
  };

  // Subheading
  const subheadingElement =
    showSubheading && subheading ? (
      <HeadingWithIcon icon={subheading.icon}>
        <h5
          className={twMerge(
            "font-bold text-primary",
            centered && "text-center",
          )}
        >
          {processText(subheading.text)}
        </h5>
      </HeadingWithIcon>
    ) : null;

  // Heading
  const headingElement =
    showHeading && heading ? (
      <HeadingWithIcon icon={heading.icon}>
        <h1 className={twMerge("text-primary", centered && "text-center")}>
          {processText(heading.text)}
        </h1>
      </HeadingWithIcon>
    ) : null;

  // Button
  const buttonElement =
    showButton && button && buttonUrl ? (
      <ButtonLink
        href={buttonUrl}
        variant={
          (button as { variant?: string }).variant as ButtonLinkProps["variant"]
        }
        target={(button as { newTab?: boolean }).newTab ? "_blank" : "_self"}
      >
        {(button as { text?: string }).text}
      </ButtonLink>
    ) : null;

  return (
    <section
      id={id}
      className={twMerge(
        "relative flex items-center justify-center w-full overflow-hidden",
        getPaddingClasses(paddingTop, paddingBottom),
        hidden && "hidden",
      )}
    >
      {/* Container */}
      <div
        className={twMerge(
          "relative flex flex-col gap-12 mx-auto w-5/6",
          getMaxWidthClass(),
          centered ? "items-center" : "items-start",
          "de:gap-8",
        )}
      >
        {/* Content wrapper */}
        <div
          className={twMerge(
            "relative z-10 flex flex-col gap-8",
            centered ? "items-center" : "items-start",
          )}
        >
          {(subheadingElement || headingElement) && (
            <header
              className={twMerge(
                "flex flex-col gap-2",
                centered ? "items-center" : "items-start",
              )}
            >
              {subheadingElement}
              {headingElement}
            </header>
          )}
          <RichTextRenderer
            className={twMerge(
              "text-[16px]",
              centered ? "text-center" : "text-left",
            )}
            richText={text.text}
          />
          {buttonElement}
        </div>
      </div>
    </section>
  );
};

export default Text;
