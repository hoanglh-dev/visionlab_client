import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Navbar from "../components/navigation/Navbar";
import Footer from "@/components/ui/footer";
import ThemeProvider from "@/components/ThemeProvider";
import { AuthProvider } from "../context/AuthContext";
import { CookieConsentProvider, useCookieConsent } from "../context/CookieConsentContext";
import { useRouter } from "next/router";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import dynamic from "next/dynamic";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import { useEffect, useState } from "react";

// Canvas animation chỉ dành cho desktop; tách khỏi bundle đầu trang và chỉ tải khi rảnh.
const CanvasCursor = dynamic(() => import("@/components/CanvasCursor"), { ssr: false });

const ConsentAwareAnalytics = () => {
  const { consentDecision } = useCookieConsent();
  // Chi load GA sau khi nguoi dung dong y (opt-in).
  return consentDecision === "accepted" ? <GoogleAnalytics /> : null;
};

const App = ({ Component, pageProps }: AppProps) => {
  const router = useRouter();
  const isAdminPage = router.pathname.startsWith("/admin");

  const [isMobile, setIsMobile] = useState(true);
  const [showCursor, setShowCursor] = useState(false);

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

  useEffect(() => {
    if (isMobile) {
      setShowCursor(false);
      return;
    }

    // Trì hoãn hiệu ứng trang trí để không tranh băng thông với LCP.
    const w = window as any;
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(() => setShowCursor(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setShowCursor(true), 2000);
    return () => window.clearTimeout(id);
  }, [isMobile]);

  return (
    <AuthProvider>
      <CookieConsentProvider>
        <ThemeProvider>
          <ConsentAwareAnalytics />
          {showCursor && <CanvasCursor />}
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
