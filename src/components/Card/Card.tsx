"use client";

import Image from "next/image";
import React from "react";
import { twMerge } from "tailwind-merge";

type CardProps = {
  imageUrl?: string;
  imageAlt?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  leftLabel?: React.ReactNode;
  rightLabel?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

const Card: React.FC<CardProps> = ({
  imageUrl,
  imageAlt,
  title,
  description,
  leftLabel,
  rightLabel,
  className,
  children,
}) => {
  return (
    <article
      className={twMerge(
        "relative flex flex-col items-start overflow-hidden rounded-2xl",
        "border border-primary/10 bg-white shadow-sm",
        "transition-shadow duration-200 hover:shadow-md hover:border-primary/15",
        className,
      )}
    >
      {/* Image */}
      {imageUrl && (
        <div className="relative z-10 w-full aspect-[16/10] overflow-hidden">
          <div className="absolute inset-0 z-10 bg-linear-to-t from-white/60 via-transparent to-transparent pointer-events-none" />
          <figure className="relative w-full h-full">
            <Image
              className="object-cover"
              src={imageUrl}
              alt={imageAlt || ""}
              fill={true}
              sizes="(min-width: 900px) 50vw, 100vw"
            />
          </figure>
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-start gap-4 w-full flex-1 px-6 py-6 de:px-8 de:py-8">
        {/* Title – same style as Text/TextImage block headings (h3 = 24px, font-bold, text-primary) */}
        {title && (
          <h4 className="font-semibold text-primary leading-tight">{title}</h4>
        )}

        {/* Description */}
        {description && (
          <div className="flex-1 text-[15px] text-dark/80 leading-relaxed">
            {description}
          </div>
        )}

        {/* Children (e.g. buttons) */}
        {children && <div className="w-full mt-auto">{children}</div>}

        {/* Labels */}
        {(leftLabel || rightLabel) && (
          <div className="flex items-center justify-between w-full pt-4 mt-2 border-t border-primary/10 text-[14px] font-medium text-dark/70">
            {leftLabel && <span>{leftLabel}</span>}
            {rightLabel && <span>{rightLabel}</span>}
          </div>
        )}
      </div>
    </article>
  );
};

export default Card;
