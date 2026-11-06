import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import Cookies from "js-cookie";
import { v4 as uuidv4 } from "uuid";

export type ConsentDecision = "accepted" | "declined" | null;

interface CookieConsentContextType {
  hasConsented: boolean;
  consentDecision: ConsentDecision;
  userToken: string | null;
  showConsentPopup: boolean;
  acceptCookies: () => void;
  declineCookies: () => void;
  openCookieSettings: () => void;
  getUserToken: () => string | null;
  generateUserToken: () => string;
}

const CookieConsentContext = createContext<
  CookieConsentContextType | undefined
>(undefined);

export const CookieConsentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [hasConsented, setHasConsented] = useState<boolean>(false);
  const [consentDecision, setConsentDecision] = useState<ConsentDecision>(null);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [showConsentPopup, setShowConsentPopup] = useState<boolean>(false);

  useEffect(() => {
    const consentStatus = Cookies.get("cookie-consent");
    const storedToken = Cookies.get("user-token");

    if (consentStatus === "accepted") {
      setConsentDecision("accepted");
      setHasConsented(true);
      if (storedToken) {
        setUserToken(storedToken);
      }
    } else if (consentStatus === "declined") {
      setConsentDecision("declined");
      setHasConsented(false);
    }
  }, []);

  const generateUserToken = useCallback((): string => uuidv4(), []);

  const acceptCookies = useCallback(() => {
    // Giữ lại token cũ để không mất danh tính khi bình luận.
    const token = Cookies.get("user-token") || generateUserToken();

    Cookies.set("cookie-consent", "accepted", {
      expires: 365,
      sameSite: "Lax",
      secure: window.location.protocol === "https:",
    });
    Cookies.set("user-token", token, {
      expires: 365,
      sameSite: "Lax",
      secure: window.location.protocol === "https:",
    });

    setHasConsented(true);
    setConsentDecision("accepted");
    setUserToken(token);
    setShowConsentPopup(false);
  }, [generateUserToken]);

  const declineCookies = useCallback(() => {
    Cookies.set("cookie-consent", "declined", {
      expires: 365,
      sameSite: "Lax",
      secure: window.location.protocol === "https:",
    });

    setHasConsented(false);
    setConsentDecision("declined");
    setUserToken(null);
    setShowConsentPopup(false);
  }, []);

  const openCookieSettings = useCallback(() => {
    setShowConsentPopup(true);
  }, []);

  const getUserToken = useCallback((): string | null => {
    if (!hasConsented) return null;
    return userToken || Cookies.get("user-token") || null;
  }, [hasConsented, userToken]);

  const contextValue: CookieConsentContextType = {
    hasConsented,
    consentDecision,
    userToken,
    showConsentPopup,
    acceptCookies,
    declineCookies,
    openCookieSettings,
    getUserToken,
    generateUserToken,
  };

  return (
    <CookieConsentContext.Provider value={contextValue}>
      {children}
    </CookieConsentContext.Provider>
  );
};

export const useCookieConsent = (): CookieConsentContextType => {
  const context = useContext(CookieConsentContext);
  if (context === undefined) {
    throw new Error(
      "useCookieConsent must be used within a CookieConsentProvider"
    );
  }
  return context;
};
