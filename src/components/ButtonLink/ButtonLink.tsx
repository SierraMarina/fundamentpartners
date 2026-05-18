"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { createLinkClickHandler } from "@/utils";

export type ButtonLinkProps = {
  children: React.ReactNode;
  className?: string;
  href: string;
  variant: "primaryButton" | "whiteButton" | "darkButton" | "transparentButton";
  target?: "_blank" | "_self";
  onClick?: () => void;
};

const ButtonLink: React.FC<ButtonLinkProps> = ({
  children,
  className,
  variant,
  href,
  target = "_self",
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const pathname = usePathname();

  const handleClick = createLinkClickHandler(href, pathname, {
    onNavigate: () => {
      setIsClicked(true);
      setTimeout(() => setIsClicked(false), 1000);
    },
    onClick,
  });

  const getVariantStyles = () => {
    switch (variant) {
      case "primaryButton":
        return "text-primary bg-tertiary/30";
      case "whiteButton":
        return "text-dark bg-white/90";
      case "darkButton":
        return "text-white bg-primary/80";
      case "transparentButton":
        return "text-dark bg-transparent";
      default:
        return "text-primary bg-tertiary/30";
    }
  };

  const getUnderlineColor = () => {
    switch (variant) {
      case "primaryButton":
        return "bg-primary";
      case "whiteButton":
        return "bg-dark";
      case "darkButton":
        return "bg-white";
      case "transparentButton":
        return "bg-dark";
      default:
        return "bg-primary";
    }
  };

  const getHoverBackground = () => {
    switch (variant) {
      case "primaryButton":
        return "hover:bg-tertiary/20";
      case "whiteButton":
        return "hover:bg-dark/10";
      case "darkButton":
        return "hover:bg-primary/90";
      case "transparentButton":
        return "hover:bg-dark/10";
      default:
        return "hover:bg-tertiary/20";
    }
  };

  return (
    <Link
      className={twMerge(
        "relative inline-flex items-center w-fit",
        "px-8 py-3 font-semibold",
        "rounded-lg overflow-visible",
        "transition-all duration-300 ease-in-out",
        getVariantStyles(),
        getHoverBackground(),
        isClicked && "pointer-events-none",
        className,
      )}
      href={href}
      prefetch={true}
      target={target}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated underline */}
      <motion.div
        className={twMerge(
          "absolute bottom-0 left-1/2 h-0.5 w-2/3",
          "-translate-x-1/2",
          getUnderlineColor(),
        )}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        style={{ transformOrigin: "center" }}
      />

      {/* Text */}
      <span className="relative z-10">{children}</span>

      {/* Arrow indicator */}
      <span
        className={twMerge(
          "relative z-10 ml-2 text-[12px] transition-opacity duration-300",
          variant === "primaryButton" && "text-primary",
          variant === "whiteButton" && "text-dark",
          variant === "darkButton" && "text-white",
          variant === "transparentButton" && "text-dark",
          isHovered ? "opacity-100" : "opacity-60",
        )}
      >
        →
      </span>

      {/* Click feedback */}
      {isClicked && (
        <motion.div
          className="absolute inset-0 rounded-lg bg-dark/10"
          animate={{ opacity: [0.3, 0] }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      )}
    </Link>
  );
};

export default ButtonLink;
