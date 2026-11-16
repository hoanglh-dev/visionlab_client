import { LAB, SITE_URL } from "./lab";

const ORG_ID = `${SITE_URL}/#organization`;
const PERSON_ID = `${SITE_URL}/#person-nguyen-dinh-vinh`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: LAB.address.streetAddress,
  addressLocality: LAB.address.addressLocality,
  addressRegion: LAB.address.addressRegion,
  addressCountry: LAB.address.addressCountry,
};

/**
 * Thực thể gốc của website. Mọi schema khác trỏ về @id này để hợp nhất entity.
 * Đặt ở trang chủ và trang /about.
 */
export const organizationJsonLd: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": ["ResearchOrganization", "EducationalOrganization"],
  "@id": ORG_ID,
  name: LAB.name,
  legalName: LAB.officialName,
  alternateName: LAB.alternateNames,
  description:
    "CVAR Lab (Computer Vision and AI Research Group) is an AI research lab in Can Tho, Vietnam, at FPT University Can Tho Campus. It conducts research in computer vision, deep learning, intelligent transportation systems, medical image analysis and multimodal AI, with more than 50 international publications.",
  url: LAB.url,
  logo: {
    "@type": "ImageObject",
    url: LAB.logo,
    width: 256,
    height: 256,
  },
  image: LAB.ogImage,
  email: LAB.email,
  telephone: LAB.phone,
  address: postalAddress,
  parentOrganization: {
    "@type": "CollegeOrUniversity",
    name: LAB.parentOrganization.name,
    url: LAB.parentOrganization.url,
  },
  director: { "@id": PERSON_ID },
  employee: { "@id": PERSON_ID },
  founder: { "@id": PERSON_ID },
  knowsAbout: LAB.knowsAbout,
  keywords: LAB.keywords,
  subjectOf: LAB.subjectOf.map((item) => ({
    "@type": "NewsArticle",
    headline: item.headline,
    url: item.url,
  })),
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "research collaboration",
    email: LAB.email,
    telephone: LAB.phone,
    availableLanguage: ["en", "vi"],
  },
};

export const websiteJsonLd: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: LAB.name,
  alternateName: LAB.fullName,
  inLanguage: ["en", "vi"],
  publisher: { "@id": ORG_ID },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

/** Dùng ở trang chủ, /about và trang profile của giảng viên. */
export const directorPersonJsonLd: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": PERSON_ID,
  name: LAB.director.name,
  alternateName: ["Vinh Nguyen Dinh", "Nguyễn Đình Vinh"],
  jobTitle: LAB.director.jobTitle,
  url: LAB.director.url,
  affiliation: { "@id": ORG_ID },
  worksFor: { "@id": ORG_ID },
  sameAs: [LAB.director.scholar],
  knowsAbout: LAB.knowsAbout,
};

export const aboutPageJsonLd: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITE_URL}/about#page`,
  url: `${SITE_URL}/about`,
  name: `About ${LAB.name}`,
  description:
    "Who CVAR Lab is, where it is based, what it researches, who leads it and how to collaborate.",
  inLanguage: "en",
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": ORG_ID },
  mainEntity: { "@id": ORG_ID },
};

export const aboutFaqJsonLd: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is CVAR Lab?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "CVAR Lab (Computer Vision and AI Research Group) is the computer vision and artificial intelligence research group of FPT University, Can Tho Campus, Vietnam.",
      },
    },
    {
      "@type": "Question",
      name: "Where is CVAR Lab located?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "CVAR Lab is based at FPT University Can Tho Campus, Số 600 Nguyễn Văn Cừ (nối dài), An Bình, Ninh Kiều, Cần Thơ, Vietnam.",
      },
    },
    {
      "@type": "Question",
      name: "Who leads CVAR Lab?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "CVAR Lab is directed by Dr. Nguyen Dinh Vinh, Head of the Information Technology Department at FPT University Can Tho Campus.",
      },
    },
    {
      "@type": "Question",
      name: "What does CVAR Lab research?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The lab works on computer vision, deep learning, intelligent transportation systems, vehicle re-identification, medical image analysis, natural language processing and multimodal large language models.",
      },
    },
    {
      "@type": "Question",
      name: "How can I collaborate with CVAR Lab?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Email vinhnd29@fe.edu.vn or use the contact page at https://visionlab.ai.vn/contact to discuss research collaboration, student internships or industry projects.",
      },
    },
  ],
};
