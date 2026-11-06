import React from "react";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { FiCheck, FiShield } from "react-icons/fi";
import { Cookie } from "lucide-react";

const CookieConsentPopup: React.FC = () => {
  const { showConsentPopup, acceptCookies, declineCookies } =
    useCookieConsent();

  if (!showConsentPopup) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="w-full max-w-md"
        >
          <Card className="relative overflow-hidden">
            {/* Decorative background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-100 opacity-50" />

            <CardHeader className="relative pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Cookie className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold text-gray-900">
                    Cookie Preferences
                  </CardTitle>
                  <CardDescription className="text-sm text-gray-600">
                    We use cookies to enhance your experience
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="relative space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <FiShield className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">
                      Interactive Features
                    </h4>
                    <p className="text-sm text-gray-600">
                      Enable comments, reactions, and other interactive features
                      on news articles.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FiCheck className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">
                      Personalized Experience
                    </h4>
                    <p className="text-sm text-gray-600">
                      Remember your preferences and provide a better browsing
                      experience.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs text-blue-800">
                  <strong>Note:</strong> By accepting cookies, you&apos;ll be
                  able to create comments, reactions, and manage your
                  interactions on news articles. Your data is protected and we
                  never share it with third parties.
                </p>
              </div>
            </CardContent>

            <CardFooter className="relative flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                onClick={declineCookies}
                variant="outline"
                className="flex-1 sm:flex-none"
              >
                Decline
              </Button>
              <Button
                onClick={acceptCookies}
                className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700"
              >
                Accept All Cookies
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CookieConsentPopup;
