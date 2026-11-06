import Link from "next/link";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Github,
  ArrowRight,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import Image from "next/image";
import { useCookieConsent } from "@/context/CookieConsentContext";

export function Footer({ className }: React.HTMLAttributes<HTMLElement>) {
  const currentYear = new Date().getFullYear();
  const { openCookieSettings, consentDecision } = useCookieConsent();

  return (
    <footer className={cn("border-t bg-muted/40", className)}>
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12 md:py-16 text-center">
        <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-5 gap-8 items-center">
          {/* Logo and Description Column */}
          <div className="space-y-6 flex flex-col items-center w-full max-w-xs">
            <div className="flex items-center space-x-2 justify-center">
              <Image
                src="/Version 2.svg"
                alt="CVAR Logo"
                width={32}
                height={32}
              />
              <span className="text-xl font-bold tracking-tight">
                CVAR Lab
              </span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              The Computer Vision and AI Research Group conducts cutting-edge
              research in computer vision, machine learning, and artificial
              intelligence.
            </p>
            {/* Social Media Links */}
            <div className="flex space-x-4 justify-center">
              <a
                href="https://twitter.com"
                className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://facebook.com"
                className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="https://instagram.com"
                className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://github.com"
                className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                aria-label="Github"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="https://linkedin.com"
                className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="space-y-4 flex flex-col items-center w-full max-w-xs">
            <h2 className="text-base font-medium">Navigation</h2>
            <nav className="grid grid-cols-2 gap-2 text-sm w-full">
              <Link
                href="/"
                className="text-muted-foreground hover:text-primary transition-colors duration-200 text-center"
              >
                Home
              </Link>

              <Link
                href="/member/faculty"
                className="text-muted-foreground hover:text-primary transition-colors duration-200 text-center"
              >
                Faculty
              </Link>
              <Link
                href="/member/student"
                className="text-muted-foreground hover:text-primary transition-colors duration-200 text-center"
              >
                Students
              </Link>
              <Link
                href="/member/alumni"
                className="text-muted-foreground hover:text-primary transition-colors duration-200 text-center"
              >
                Alumni
              </Link>
              <Link
                href="/news"
                className="text-muted-foreground hover:text-primary transition-colors duration-200 text-center"
              >
                News
              </Link>
              <Link
                href="/publication/international"
                className="text-muted-foreground hover:text-primary transition-colors duration-200 text-center"
              >
                Publications
              </Link>
              <Link
                href="/contact"
                className="text-muted-foreground hover:text-primary transition-colors duration-200 text-center"
              >
                Contact
              </Link>
            </nav>
          </div>

          {/* Contact Info Column */}
          <div className="space-y-4 flex flex-col items-center w-full max-w-xs">
            <h2 className="text-base font-medium">Contact</h2>
            <address className="not-italic space-y-3 text-sm text-muted-foreground w-full">
              <p className="flex items-start justify-center">
                <MapPin className="h-5 w-5 mr-2 mt-0.5 text-primary/70 flex-shrink-0" />
                <a
                  href="https://maps.app.goo.gl/hDN1giGFoG63MJiy9"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>
                    FPT University Cantho Campus
                    <br />
                    Số 600 Đường Nguyễn Văn Cừ (nối dài), P. An Bình, Q. Ninh
                    Kiều, TP. Cần Thơ
                  </span>
                </a>
              </p>
              <p className="flex items-center justify-center">
                <Mail className="h-5 w-5 mr-2 text-primary/70 flex-shrink-0" />
                <a
                  href="mailto:vinhnd@aivnleaning.edu.vn"
                  className="hover:text-primary transition-colors duration-200"
                >
                  vinhnd@aivnleaning.edu.vn
                </a>
              </p>
              <p className="flex items-center justify-center">
                <Mail className="h-5 w-5 mr-2 text-primary/70 flex-shrink-0" />
                <a
                  href="mailto:nguyendinhvinh2004@gmail.com"
                  className="hover:text-primary transition-colors duration-200"
                >
                  nguyendinhvinh2004@gmail.com
                </a>
              </p>
              <p className="flex items-center justify-center">
                <Phone className="h-5 w-5 mr-2 text-primary/70 flex-shrink-0" />
                <a
                  href="tel:0975894685"
                  className="hover:text-primary transition-colors duration-200"
                >
                  0975 894 685
                </a>
              </p>
            </address>
          </div>

          {/* Flag Counter Column */}
          <div className="space-y-4 flex flex-col items-center w-full max-w-xs">
            <h2 className="text-base font-medium">Visitors</h2>
            {consentDecision === "accepted" ? (
              <div className="flex justify-center">
                <a
                  href="https://info.flagcounter.com/Gev7"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="https://s01.flagcounter.com/count2/Gev7/bg_FFFFFF/txt_000000/border_CCCCCC/columns_2/maxflags_10/viewers_0/labels_0/pageviews_0/flags_0/percent_0/"
                    alt="Flag Counter"
                    width={162}
                    height={137}
                    loading="lazy"
                    className="h-auto max-w-full"
                  />
                </a>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center">
                Bộ đếm khách truy cập chỉ tải sau khi bạn đồng ý cookie.
              </p>
            )}
            <p className="text-sm text-muted-foreground text-center">
              Track our global reach and visitor statistics
            </p>
          </div>

          {/* Newsletter Column */}
          <div className="space-y-4 flex flex-col items-center w-full max-w-xs">
            <h2 className="text-base font-medium">Newsletter</h2>
            <p className="text-sm text-muted-foreground text-center">
              Stay updated with our latest research and upcoming events.
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="space-y-3 w-full"
            >
              <div className="flex flex-col space-y-2">
                <Input
                  type="email"
                  placeholder="Your email address"
                  className="w-full border-muted-foreground/20"
                  aria-label="Email for newsletter"
                />
                <Button type="submit" className="w-full justify-center group">
                  Subscribe
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                We respect your privacy and will never share your information.
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-border/50">
        <div className="container mx-auto px-4 py-6 flex flex-col justify-center items-center text-center text-sm text-muted-foreground">
          <div className="mb-2">
            &copy; {currentYear} CVAR Lab. All rights reserved.
          </div>
          <div className="mb-2">
            This website is developed and operated by{" "}
            <Link
              href="/member/d47d2d5a-2ab3-412f-963d-5df65503cbfc"
              className="hover:text-primary transition-colors duration-200 underline"
            >
              Huy Hoang Le
            </Link>
          </div>
          <div className="flex space-x-6">
            <Link
              href="/privacy-policy"
              className="hover:text-primary transition-colors duration-200"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-of-service"
              className="hover:text-primary transition-colors duration-200"
            >
              Terms of Service
            </Link>
            <Link
              href="/accessibility"
              className="hover:text-primary transition-colors duration-200"
            >
              Accessibility
            </Link>
            <button
              type="button"
              onClick={openCookieSettings}
              className="hover:text-primary transition-colors duration-200"
            >
              Cookie settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
