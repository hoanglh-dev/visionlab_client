import Link from "next/link";
import Seo from "@/components/Seo";
import { SITE_URL } from "@/components/Seo";

export default function PrivacyPolicyPage() {
  return (
    <>
      <Seo
        title="Privacy & Cookie Policy | CVAR Lab"
        description="How CVAR Lab uses cookies and personal data, and how you can control your consent."
      />

      <div className="container mx-auto max-w-3xl px-4 py-16">
        <h1 className="mb-2 text-4xl font-bold tracking-tight">Privacy &amp; Cookie Policy</h1>
        <p className="mb-10 text-sm text-muted-foreground">Last updated: 6 November 2026</p>

        <div className="space-y-8 text-muted-foreground">
          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">1. Who we are</h2>
            <p>
              CVAR Lab (&ldquo;we&rdquo;, &ldquo;us&rdquo;) operates {SITE_URL}. This policy explains which
              cookies we use, why, and how you can control them.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">2. Cookies we use</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-2 pr-4 font-semibold">Cookie</th>
                    <th className="py-2 pr-4 font-semibold">Type</th>
                    <th className="py-2 font-semibold">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 pr-4"><code>cookie-consent</code></td>
                    <td className="py-2 pr-4">Necessary</td>
                    <td className="py-2">Remembers your cookie choice for 12 months.</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4"><code>user-token</code></td>
                    <td className="py-2 pr-4">Necessary (only after accepting)</td>
                    <td className="py-2">Anonymous identifier so you can post comments and reactions.</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4"><code>token</code></td>
                    <td className="py-2 pr-4">Necessary</td>
                    <td className="py-2">Admin sign-in session for lab staff.</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">theme (local storage)</td>
                    <td className="py-2 pr-4">Necessary</td>
                    <td className="py-2">Remembers light/dark mode.</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">Google Analytics (_ga, _ga_*)</td>
                    <td className="py-2 pr-4">Analytics (opt-in)</td>
                    <td className="py-2">Aggregated statistics about visits. Loaded only if you press &ldquo;Accept&rdquo;.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">3. Analytics</h2>
            <p>
              We use Google Analytics 4 to understand which pages are useful. The analytics script is
              <strong> not loaded</strong> until you accept cookies, and we do not use it for advertising
              or sell your data.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">4. Your choices</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>You can decline analytics cookies; the site still works.</li>
              <li>You can change your choice at any time via &ldquo;Cookie settings&rdquo; in the footer.</li>
              <li>You can delete cookies in your browser at any time.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">5. Contact</h2>
            <p>
              Questions about this policy? Reach us via the <Link href="/contact" className="text-primary underline">contact page</Link>.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
