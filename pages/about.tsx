import Link from "next/link";
import Seo from "@/components/Seo";
import { breadcrumbJsonLd } from "@/lib/breadcrumbs";
import { LAB, SITE_URL } from "@/lib/lab";
import {
  aboutFaqJsonLd,
  aboutPageJsonLd,
  directorPersonJsonLd,
  organizationJsonLd,
} from "@/lib/lab-schema";

const FAQS = [
  {
    q: "What is CVAR Lab?",
    a: "CVAR Lab (Computer Vision and AI Research Group) is the computer vision and artificial intelligence research group of FPT University, Can Tho Campus, Vietnam.",
  },
  {
    q: "Where is CVAR Lab located?",
    a: "CVAR Lab is based at FPT University Can Tho Campus, Số 600 Nguyễn Văn Cừ (nối dài), An Bình, Ninh Kiều, Cần Thơ, Vietnam.",
  },
  {
    q: "Who leads CVAR Lab?",
    a: "CVAR Lab is directed by Dr. Nguyen Dinh Vinh, Head of the Information Technology Department at FPT University Can Tho Campus.",
  },
  {
    q: "What does CVAR Lab research?",
    a: "The lab works on computer vision, deep learning, intelligent transportation systems, vehicle re-identification, medical image analysis, natural language processing and multimodal large language models.",
  },
  {
    q: "How can I collaborate with CVAR Lab?",
    a: "Email vinhnd29@fe.edu.vn or use the contact page to discuss research collaboration, student internships or industry projects.",
  },
];

const RESEARCH_AREAS = [
  {
    title: "Computer Vision",
    body: "Object detection, segmentation, vehicle re-identification and visual recognition for real-world scenes.",
  },
  {
    title: "Deep Learning & Edge AI",
    body: "Efficient models for resource-limited devices, ensemble learning and semi-supervised learning.",
  },
  {
    title: "Intelligent Transportation Systems",
    body: "Traffic surveillance, taillight and obstacle detection, vehicle retrieval and smart mobility.",
  },
  {
    title: "Medical & Agricultural AI",
    body: "Medical image analysis, canine eye disease diagnosis and plant leaf disease classification.",
  },
  {
    title: "NLP & Multimodal LLMs",
    body: "Natural-language vehicle retrieval, scientific text processing and multimodal large language models.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Seo
        title="About CVAR Lab | AI Research Lab in Can Tho, FPT University"
        description="CVAR Lab is an AI research lab in Can Tho, Vietnam, at FPT University Can Tho Campus. Learn who we are, what we research and how to collaborate."
        keywords={LAB.keywords}
        jsonLd={[
          aboutPageJsonLd,
          organizationJsonLd,
          directorPersonJsonLd,
          aboutFaqJsonLd,
          breadcrumbJsonLd([
            { name: "Home", url: SITE_URL },
            { name: "About", url: `${SITE_URL}/about` },
          ]),
        ]}
      />

      <div className="container mx-auto max-w-4xl px-4 py-12 md:py-16">
        <nav className="mb-6 text-sm text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span>About</span>
        </nav>

        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          About CVAR Lab
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          <strong>CVAR Lab</strong> (the <strong>Computer Vision and AI Research Group</strong>)
          is an AI research lab in Can Tho, in the Mekong Delta of Vietnam. It is
          part of <strong>FPT University, Can Tho Campus</strong>, and develops
          computer vision, deep learning and intelligent systems. The lab has
          published more than 50 international peer-reviewed papers.
        </p>

        <section className="mt-10">
          <h2 className="text-2xl font-bold">Key facts</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Official name
              </dt>
              <dd className="mt-1">{LAB.officialName}</dd>
            </div>
            <div className="rounded-lg border p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Parent organisation
              </dt>
              <dd className="mt-1">
                <a
                  href={LAB.parentOrganization.url}
                  className="text-primary hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  FPT University
                </a>
              </dd>
            </div>
            <div className="rounded-lg border p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Location
              </dt>
              <dd className="mt-1">
                FPT University Can Tho Campus, {LAB.address.streetAddress},{" "}
                {LAB.address.addressLocality}, Vietnam
              </dd>
            </div>
            <div className="rounded-lg border p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Director
              </dt>
              <dd className="mt-1">
                <Link href={LAB.director.url} className="text-primary hover:underline">
                  Dr. Nguyen Dinh Vinh
                </Link>
                , Head of Information Technology
              </dd>
            </div>
            <div className="rounded-lg border p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                People
              </dt>
              <dd className="mt-1">1 faculty director, 30 student researchers, 17 alumni</dd>
            </div>
            <div className="rounded-lg border p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Output
              </dt>
              <dd className="mt-1">
                50+ peer-reviewed publications (IEEE, ACM, Springer), 45+ news updates
              </dd>
            </div>
          </dl>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold">Research areas</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {RESEARCH_AREAS.map((area) => (
              <div key={area.title} className="rounded-lg border p-4">
                <h3 className="font-semibold">{area.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{area.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            See current directions and projects on the{" "}
            <Link href="/research" className="text-primary hover:underline">
              research page
            </Link>
            .
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold">Selected publications</h2>
          <ul className="mt-4 space-y-4">
            {LAB.selectedPublications.map((pub) => (
              <li key={pub.url} className="rounded-lg border p-4">
                <Link href={pub.url} className="font-semibold text-primary hover:underline">
                  {pub.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  {pub.venue} · {pub.year}
                  {pub.doi ? ` · DOI ${pub.doi}` : ""}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            The complete list is on the{" "}
            <Link href="/publication/international" className="text-primary hover:underline">
              international publications page
            </Link>
            .
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold">Collaborate with us</h2>
          <p className="mt-3 text-muted-foreground">
            We welcome research collaborations, visiting students, industry
            projects and co-supervision. Contact{" "}
            <a href={`mailto:${LAB.email}`} className="text-primary hover:underline">
              {LAB.email}
            </a>{" "}
            or use the{" "}
            <Link href="/contact" className="text-primary hover:underline">
              contact page
            </Link>
            . For citation and press requests, use the official lab name{" "}
            <em>{LAB.officialName}</em>.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold">Frequently asked questions</h2>
          <dl className="mt-4 space-y-4">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-lg border p-4">
                <dt className="font-semibold">{item.q}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
