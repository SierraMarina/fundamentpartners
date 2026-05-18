import Image from "next/image";
import Link from "next/link";
import React from "react";
import { twMerge } from "tailwind-merge";
import {
  AnimatedWrapper,
  BackgroundImage,
  BackgroundVideo,
  ButtonLink,
  type ButtonLinkProps,
  HeadingWithIcon,
} from "@/components";
import type { VisualBlock } from "@/payload-types";
import type { Globals, RawUrl } from "@/types";
import { getMediaUrlAndAlt, getMimeType, getUrl, processText } from "@/utils";

const Visual: React.FC<VisualBlock & { id?: string; globals: Globals }> = ({
  visual,
  height,
  opacity,
  showHeading,
  heading,
  showButton,
  button,
  showSocialMedia,
  socialMedia,
  hidden,
  id,
  globals,
}) => {
  const { url: visualUrl, alt: visualAlt } = visual
    ? getMediaUrlAndAlt(visual)
    : { url: "", alt: "" };
  const mimeType = getMimeType(visual);
  const isVideo = mimeType?.startsWith("video/") ?? false;
  const buttonUrl = showButton ? getUrl(button as RawUrl, globals) : undefined;
  const opacityValue = opacity !== undefined ? opacity / 100 : 1;

  const getHeightClasses = () => {
    switch (height) {
      case "small":
        return "h-90 de:h-120";
      case "medium":
        return "h-120 de:h-150";
      case "large":
        return "h-150 de:h-180";
      default:
        return "h-120 de:h-150";
    }
  };

  return (
    <section
      id={id}
      className={twMerge(
        "relative flex items-center justify-center w-full",
        getHeightClasses(),
        hidden && "hidden",
      )}
    >
      {/* Background video or image */}
      {visualUrl && (
        <div className="absolute inset-0" style={{ opacity: opacityValue }}>
          {isVideo ? (
            <BackgroundVideo
              alt={visualAlt}
              src={visualUrl}
              type={mimeType ?? "video/webm"}
            />
          ) : (
            <BackgroundImage alt={visualAlt} src={visualUrl} />
          )}
        </div>
      )}

      {/* Heading - centered */}
      {showHeading && heading && (
        <div className="z-10 absolute bottom-56 de:bottom-1/2 left-1/2 -translate-x-1/2 de:translate-y-1/2">
          <AnimatedWrapper delay={0} direction="up">
            <HeadingWithIcon icon={heading.icon}>
              <h1
                className={twMerge(
                  "text-center font-semibold",
                  visualUrl ? "text-primary" : "text-dark",
                )}
              >
                {processText(heading.text)}
              </h1>
            </HeadingWithIcon>
          </AnimatedWrapper>
        </div>
      )}

      {/* Button - bottom left */}
      {showButton && button && buttonUrl && (
        <div className="z-10 absolute bottom-8 left-8 de:bottom-16 de:left-16">
          <AnimatedWrapper delay={0.1} direction="up">
            <ButtonLink
              variant={button.variant as ButtonLinkProps["variant"]}
              href={buttonUrl}
              target={button.newTab ? "_blank" : "_self"}
            >
              {button.text}
            </ButtonLink>
          </AnimatedWrapper>
        </div>
      )}

      {/* Social media links - left above button on mobile, bottom right on desktop */}
      {showSocialMedia &&
        socialMedia?.links &&
        socialMedia.links.length > 0 && (
          <div className="z-10 absolute bottom-28 left-8 de:bottom-16 de:left-auto de:right-16">
            <AnimatedWrapper delay={0.1} direction="up">
              <div className="flex items-center justify-start gap-6 de:justify-end">
                {socialMedia.links.map((link, index) => {
                  const { url: iconUrl, alt: iconAlt } = link.icon
                    ? getMediaUrlAndAlt(link.icon)
                    : { url: undefined, alt: undefined };

                  if (!iconUrl || !link.url) {
                    return null;
                  }

                  return (
                    <Link
                      className={twMerge(
                        "flex items-center justify-center rounded-full",
                        "transition-opacity duration-200 hover:opacity-80",
                      )}
                      key={index}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Social media link ${index + 1}`}
                    >
                      <span className="relative block h-9 w-9">
                        <Image
                          className="w-9 h-9 object-contain"
                          src={iconUrl}
                          alt={iconAlt || `Social media link ${index + 1}`}
                          width={36}
                          height={36}
                          loading="eager"
                        />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </AnimatedWrapper>
          </div>
        )}
    </section>
  );
};

export default Visual;
