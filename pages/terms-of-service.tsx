import Link from "next/link";
import Seo from "@/components/Seo";

export default function TermsOfServicePage() {
  return (
    <>
      <Seo
        title="Terms of Service | CVAR Lab"
        description="Terms for using the CVAR Lab website, its content and interactive features."
      />

      <div className="container mx-auto max-w-3xl px-4 py-16">
        <h1 className="mb-2 text-4xl font-bold tracking-tight">Terms of Service</h1>
        <p className="mb-10 text-sm text-muted-foreground">Last updated: 6 November 2026</p>

        <div className="space-y-8 text-muted-foreground">
          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">1. Acceptance</h2>
            <p>
              By using this website you agree to these terms. If you do not agree, please stop using the site.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">2. Content</h2>
            <p>
              Research content, publications, images and project descriptions are provided for information.
              They remain the property of CVAR Lab or the respective authors and may not be reused commercially
              without permission.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">3. Interactive features</h2>
            <p>
              Comments and reactions are moderated. Do not post unlawful, abusive or spam content. We may remove
              content or block access to protect the site and its users.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">4. Availability</h2>
            <p>
              We aim to keep the site available but do not guarantee uninterrupted access or that content is
              always complete or up to date.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">5. Contact</h2>
            <p>
              For questions about these terms, use the <Link href="/contact" className="text-primary underline">contact page</Link>.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
