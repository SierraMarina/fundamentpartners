"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState, useEffect } from "react";
import { twMerge } from "tailwind-merge";

interface CookieNotificationProps {
  className?: string;
}

const CookieNotification: React.FC<CookieNotificationProps> = ({
  className,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const cookiePolicyT = useTranslations("cookiePolicy");
  const generalT = useTranslations("general");

  useEffect(() => {
    if (!localStorage.getItem("cookieAccepted")) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookieAccepted", "true");
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem("cookieAccepted", "false");
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={twMerge(
            "z-100 fixed left-0 right-0 bottom-0 min-w-[375px]",
            "bg-dark border-t border-white/10 shadow-2xl",
            "backdrop-blur-sm",
            className,
          )}
        >
          {/* Container */}
          <div
            className={twMerge(
              "relative flex flex-col gap-6",
              "w-5/6 max-w-7xl py-8 mx-auto",
              "de:flex-row de:items-center de:gap-8",
            )}
          >
            {/* Notification */}
            <p className="flex-1 text-light/90 text-[16px] leading-relaxed">
              {generalT("cookieNotification")}{" "}
              <Link
                className={twMerge(
                  "text-primary font-semibold",
                  "transition-opacity duration-200 hover:opacity-80",
                )}
                href={cookiePolicyT("url")}
                prefetch={true}
              >
                {generalT("cookiePolicy")}
              </Link>
              .
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              {/* Decline button */}
              <button
                className={twMerge(
                  "relative inline-flex items-center w-fit",
                  "px-8 py-3 font-semibold rounded-lg",
                  "text-light/90 bg-transparent border-2 border-white/30",
                  "transition-all duration-300 ease-in-out",
                  "hover:bg-white/10 hover:text-light",
                )}
                onClick={handleDecline}
              >
                {generalT("decline")}
              </button>

              {/* Accept button */}
              <button
                className={twMerge(
                  "relative inline-flex items-center w-fit",
                  "px-8 py-3 font-semibold rounded-lg",
                  "text-white bg-primary/80",
                  "transition-all duration-300 ease-in-out",
                  "hover:bg-primary/90",
                )}
                onClick={handleAccept}
              >
                {generalT("accept")}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieNotification;
