import Link from "next/link";
import Seo from "@/components/Seo";

export default function AccessibilityPage() {
  return (
    <>
      <Seo
        title="Accessibility | CVAR Lab"
        description="CVAR Lab's commitment to making this website usable for everyone, and how to report accessibility issues."
      />

      <div className="container mx-auto max-w-3xl px-4 py-16">
        <h1 className="mb-2 text-4xl font-bold tracking-tight">Accessibility</h1>
        <p className="mb-10 text-sm text-muted-foreground">Last updated: 6 November 2026</p>

        <div className="space-y-8 text-muted-foreground">
          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">Our commitment</h2>
            <p>
              We want everyone to be able to read our research and use this site. We aim to follow the
              Web Content Accessibility Guidelines (WCAG) 2.1 level AA.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">What we do</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>Semantic headings and landmarks so screen readers can navigate.</li>
              <li>Keyboard-accessible navigation, forms and dialogs.</li>
              <li>Text alternatives for meaningful images.</li>
              <li>Light and dark themes with sufficient contrast.</li>
              <li>Reduced reliance on motion for core content.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">Known limitations</h2>
            <p>
              Some embedded third-party content (YouTube videos, Google Drive documents) may not fully meet
              these guidelines. We provide text descriptions where possible.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-foreground">Report an issue</h2>
            <p>
              If you find a barrier, please tell us via the <Link href="/contact" className="text-primary underline">contact page</Link>
              {" "}and include the page address and what went wrong. We will respond as soon as we can.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
