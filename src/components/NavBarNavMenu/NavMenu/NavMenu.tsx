"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { twMerge } from "tailwind-merge";
import { ButtonLink, type ButtonLinkProps } from "@/components";
import { useNavMenu, usePage } from "@/contexts";
import { createLinkClickHandler } from "@/utils";
import type { NavigationLink } from "@/types";

type NavMenuProps = {
  className?: string;
  links: NavigationLink[];
  slideOutMenu?: boolean;
  button?: {
    variant: ButtonLinkProps["variant"];
    text: string;
    href: string;
    newTab: boolean;
  };
};

const NavMenu: React.FC<NavMenuProps> = ({
  className,
  links,
  slideOutMenu = false,
  button,
}) => {
  const pathname = usePathname();
  const { isOpen, close } = useNavMenu();
  const { currentPage, currentPageSlug } = usePage();

  // Filter links based on visibility rules
  const filteredLinks = links.filter((link) => {
    // Show on every page
    if (link.showOnEveryPage) {
      return true;
    }

    // Show on home page
    if (
      currentPage === "home" &&
      currentPageSlug === "" &&
      link.showOnHomePage
    ) {
      return true;
    }

    // Show on blog page
    if (currentPage === "blog" && link.showOnBlogPage) {
      return true;
    }

    // Show on legal pages
    if (
      (currentPage === "privacy-policy" ||
        currentPage === "cookie-policy" ||
        currentPage === "terms-and-conditions") &&
      link.showOnLegalPages
    ) {
      return true;
    }

    // Show on specific pages
    if (currentPageSlug && link.pageSlugs && link.pageSlugs.length > 0) {
      return link.pageSlugs.includes(currentPageSlug);
    }

    return false;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={twMerge(
            "z-50 fixed inset-0 flex flex-col overflow-hidden",
            !isOpen && "pointer-events-none",
            className,
          )}
          initial={
            slideOutMenu
              ? { x: "100%", opacity: 0 }
              : { opacity: 0, backdropFilter: "blur(0px)" }
          }
          animate={
            slideOutMenu
              ? { x: 0, opacity: 1 }
              : { opacity: 1, backdropFilter: "blur(8px)" }
          }
          exit={
            slideOutMenu
              ? { x: "100%", opacity: 0 }
              : { opacity: 0, backdropFilter: "blur(0px)" }
          }
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              close();
            }
          }}
        >
          {/* Full-screen background */}
          <div
            className={twMerge(
              "pointer-events-none absolute inset-0",
              "bg-linear-to-br from-secondary/40 via-white to-primary/5",
              "border border-primary/5",
            )}
            aria-hidden
          />
          {/* Decorative shapes */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden
          >
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-tertiary/15 blur-3xl" />
            <div className="absolute right-1/4 top-1/3 h-40 w-40 rotate-12 rounded-2xl bg-primary/5" />
            <div className="absolute bottom-1/4 left-1/4 h-24 w-24 -rotate-6 rounded-xl bg-tertiary/10" />
          </div>

          <div
            className="relative flex h-full w-full flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: spacing for status bar + close area */}
            <header className="relative z-10 flex shrink-0 items-center justify-end px-6 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-4">
              <motion.button
                className={twMerge(
                  "flex h-12 w-12 items-center justify-center rounded-2xl",
                  "border border-primary/10 bg-white/80 text-primary shadow-sm",
                  "transition-colors duration-200 hover:border-primary/20 hover:bg-white hover:shadow-md",
                )}
                onClick={close}
                type="button"
                aria-label="Close menu"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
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
              </motion.button>
            </header>

            {/* Scrollable content */}
            <motion.div
              className={twMerge(
                "relative z-10 flex-1 overflow-y-auto px-6 pb-12",
                "flex flex-col items-center justify-start min-h-0 pt-4",
              )}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: 0.5,
                delay: 0.08,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              <div className="w-full max-w-xl mx-auto">
                {/* Title */}
                <motion.p
                  className="mb-10 text-center font-semibold text-primary/40 text-[14px] uppercase tracking-widest"
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.15,
                    ease: "easeOut",
                  }}
                >
                  Menu
                </motion.p>

                {/* CTA button */}
                {button && (
                  <motion.div
                    className="mb-12 flex justify-center"
                    initial={{ y: 16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.18,
                      ease: "easeOut",
                    }}
                  >
                    <ButtonLink
                      variant={button.variant}
                      href={button.href}
                      target={button.newTab ? "_blank" : "_self"}
                      onClick={close}
                    >
                      {button.text}
                    </ButtonLink>
                  </motion.div>
                )}

                {/* Links */}
                <nav
                  className="flex flex-col gap-2"
                  aria-label="Main navigation"
                >
                  {filteredLinks.map((link, index) => {
                    const isActive =
                      link.clickable &&
                      pathname !== "" &&
                      (pathname === link.href ||
                        (link.href !== "/" && pathname.startsWith(link.href)));
                    const hasActiveSublink = link.subLinks.some(
                      (s) =>
                        pathname === s.href ||
                        (s.href !== "/" && pathname.startsWith(s.href)),
                    );
                    return (
                      <motion.div
                        className={twMerge(
                          "flex flex-col rounded-2xl border transition-all duration-300",
                          isActive || hasActiveSublink
                            ? "border-primary/20 bg-tertiary/10 shadow-sm"
                            : "border-transparent bg-tertiary/10 hover:border-primary/10",
                        )}
                        key={index}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{
                          duration: 0.45,
                          delay: 0.22 + index * 0.08,
                          ease: [0.4, 0, 0.2, 1],
                        }}
                      >
                        {link.clickable ? (
                          <Link
                            className={twMerge(
                              "block rounded-xl px-6 py-5 text-[17px] font-semibold",
                              "transition-colors duration-200",
                              isActive
                                ? "text-primary"
                                : "text-primary hover:text-primary",
                            )}
                            href={link.href}
                            target={link.newTab ? "_blank" : "_self"}
                            rel={
                              link.newTab ? "noopener noreferrer" : undefined
                            }
                            prefetch={true}
                            onClick={createLinkClickHandler(
                              link.href,
                              pathname,
                              {
                                onNavigate: close,
                                onClick: close,
                              },
                            )}
                          >
                            {link.text}
                          </Link>
                        ) : (
                          <div className="rounded-xl px-6 py-5">
                            <span className="text-[17px] font-semibold text-primary/60">
                              {link.text}
                            </span>
                          </div>
                        )}

                        {/* Sublinks */}
                        {link.subLinks.length > 0 && (
                          <motion.div
                            className={twMerge(
                              "flex flex-col gap-0.5 border-l-2 border-primary/20 ml-6 pl-5 py-3 mb-3",
                            )}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{
                              duration: 0.35,
                              delay: 0.3 + index * 0.08,
                            }}
                          >
                            {link.subLinks.map((sublink, i) => {
                              const isSublinkActive =
                                pathname === sublink.href ||
                                (sublink.href !== "/" &&
                                  pathname.startsWith(sublink.href));
                              return (
                                <Link
                                  className={twMerge(
                                    "block rounded-lg px-4 py-3 text-[15px] font-medium",
                                    "transition-colors duration-200",
                                    isSublinkActive
                                      ? "text-primary"
                                      : "text-primary/75 hover:text-primary",
                                  )}
                                  key={i}
                                  href={sublink.href}
                                  target={sublink.newTab ? "_blank" : "_self"}
                                  rel={
                                    sublink.newTab
                                      ? "noopener noreferrer"
                                      : undefined
                                  }
                                  prefetch={true}
                                  onClick={createLinkClickHandler(
                                    sublink.href,
                                    pathname,
                                    {
                                      onNavigate: close,
                                      onClick: close,
                                    },
                                  )}
                                >
                                  {sublink.text}
                                </Link>
                              );
                            })}
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </nav>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NavMenu;
