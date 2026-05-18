"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { NavLink } from "@/components";
import { ChevronDown } from "@/components/icons";
import { createLinkClickHandler } from "@/utils";

export type NavBarDropdownLinkProps = {
  className?: string;
  text: string;
  href?: string;
  newTab?: boolean;
  subLinks: { text: string; href: string; newTab: boolean }[];
  clickable?: boolean;
  onClick?: () => void;
};

const NavBarDropdownLink: React.FC<NavBarDropdownLinkProps> = ({
  className,
  text,
  href,
  newTab,
  subLinks,
  clickable = true,
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const pathname = usePathname();

  const handleClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (href && clickable) {
      const linkHandler = createLinkClickHandler(href, pathname, {
        onNavigate: () => {
          setIsClicked(true);
          setTimeout(() => setIsClicked(false), 1000);
        },
        onClick,
      });

      linkHandler(e);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <div
      className={twMerge(
        "relative h-full",
        isClicked && "pointer-events-none",
        className,
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Link */}
      <NavLink
        className="h-full"
        href={clickable ? href : undefined}
        target={newTab ? "_blank" : "_self"}
      >
        {/* Text and dropdown arrow */}
        <motion.div
          className="flex items-center gap-2 h-full"
          onClick={handleClick}
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
        >
          {/* Text */}
          <motion.span
            className="text-[15px] font-medium"
            animate={{
              color: isHovered ? "rgb(91, 112, 105)" : "rgb(255, 255, 255)",
            }}
            transition={{ duration: 0.3 }}
          >
            {text}
          </motion.span>

          {/* Dropdown arrow */}
          <motion.div
            className="flex items-center"
            animate={{
              rotate: isHovered ? 180 : 0,
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <motion.span
              animate={{
                color: isHovered
                  ? "rgb(91, 112, 105)"
                  : "rgba(255, 255, 255, 0.7)",
              }}
              transition={{ duration: 0.3 }}
            >
              <ChevronDown className="w-4 h-4" />
            </motion.span>
          </motion.div>
        </motion.div>
      </NavLink>

      {/* Dropdown list */}
      <AnimatePresence>
        {isHovered && subLinks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{
              duration: 0.2,
              ease: "easeOut",
            }}
            className={twMerge(
              "z-40 absolute -left-2 top-full flex flex-col w-56",
              "rounded-xl bg-white shadow-xl",
              "border border-gray-100/50 overflow-hidden backdrop-blur-md",
            )}
          >
            {/* Sublinks */}
            {subLinks.map((subLink, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.2,
                  delay: index * 0.05,
                }}
              >
                {/* Sublink */}
                <NavLink
                  className={twMerge(
                    "block px-5 py-3",
                    "hover:bg-primary/5 transition-colors duration-200",
                  )}
                  href={subLink.href}
                  target={subLink.newTab ? "_blank" : "_self"}
                >
                  <motion.span
                    className="text-[14px] font-medium text-dark/80"
                    whileHover={{ color: "rgb(91, 112, 105)", x: 4 }}
                    transition={{ duration: 0.2 }}
                  >
                    {subLink.text}
                  </motion.span>
                </NavLink>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NavBarDropdownLink;
