import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Navbar from "../components/navigation/Navbar";
import Footer from "@/components/ui/footer";
import ThemeProvider from "@/components/ThemeProvider";
import { AuthProvider } from "../context/AuthContext";
import { CookieConsentProvider, useCookieConsent } from "../context/CookieConsentContext";
import { useRouter } from "next/router";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import CanvasCursor from "@/components/CanvasCursor";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import { useEffect, useState } from "react";

const ConsentAwareAnalytics = () => {
  const { consentDecision } = useCookieConsent();
  // Chi load GA sau khi nguoi dung dong y (opt-in).
  return consentDecision === "accepted" ? <GoogleAnalytics /> : null;
};

const App = ({ Component, pageProps }: AppProps) => {
  const router = useRouter();
  const isAdminPage = router.pathname.startsWith("/admin");

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIsMobile();

    window.addEventListener("resize", checkIsMobile);

    return () => {
      window.removeEventListener("resize", checkIsMobile);
    };
  }, []);

  return (
    <AuthProvider>
      <CookieConsentProvider>
        <ThemeProvider>
          <ConsentAwareAnalytics />
          {!isMobile && <CanvasCursor />}
          <div className="flex min-h-screen flex-col">
            {!isAdminPage && <Navbar />}
            <main className={`flex-1 ${!isAdminPage ? "" : "bg-gray-100"}`}>
              <Component {...pageProps} />
            </main>
            {!isAdminPage && <Footer />}
          </div>
          <CookieConsentBanner />
        </ThemeProvider>
      </CookieConsentProvider>
    </AuthProvider>
  );
};

export default App;
