import React from "react";
import Link from "next/link";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie } from "lucide-react";

/**
 * Banner đồng ý cookie dạng thanh ngang dưới cùng.
 * Không dùng modal full-screen để tránh bị Google xếp vào
 * "intrusive interstitial" và không che nội dung trang.
 */
const CookieConsentBanner: React.FC = () => {
  const { consentDecision, showConsentPopup, acceptCookies, declineCookies } =
    useCookieConsent();

  const visible = consentDecision === null || showConsentPopup;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          role="region"
          aria-label="Cookie consent"
          className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Cookie className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
              <p className="text-sm text-muted-foreground">
                We use necessary cookies to run this site and optional analytics
                cookies to understand how it is used. Analytics only loads if you
                accept.{" "}
                <Link href="/privacy-policy" className="text-primary underline">
                  Learn more
                </Link>
              </p>
            </div>

            <div className="flex flex-shrink-0 items-center gap-3 self-end sm:self-auto">
              <Button variant="outline" size="sm" onClick={declineCookies}>
                Decline
              </Button>
              <Button size="sm" onClick={acceptCookies}>
                Accept
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsentBanner;
