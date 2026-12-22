import Head from "next/head";
import { useRouter } from "next/router";

export const SITE_URL = "https://visionlab.ai.vn";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.jpg`;

const DEFAULT_DESCRIPTION =
  "CVAR Lab (Computer Vision and AI Research Group) at FPT University: research, publications, products, members and news in computer vision and artificial intelligence.";

export interface SeoProps {
  title: string;
  description?: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  keywords?: readonly string[];
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export default function Seo({
  title,
  description,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  noIndex = false,
  keywords,
  jsonLd,
}: SeoProps) {
  const router = useRouter();
  const cleanPath = router.asPath.split("?")[0].split("#")[0];
  const canonical = `${SITE_URL}${cleanPath === "/" ? "" : cleanPath}`;
  const desc = (description || DEFAULT_DESCRIPTION).replace(/\s+/g, " ").trim().slice(0, 300);
  const img = image ? encodeURI(image) : DEFAULT_OG_IMAGE;
  const blocks = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={desc} />
      {keywords && keywords.length > 0 && (
        <meta name="keywords" content={keywords.join(", ")} />
      )}
      <link rel="canonical" href={canonical} />
      <link rel="alternate" type="application/rss+xml" title="CVAR Lab News" href={`${SITE_URL}/rss.xml`} />
      {noIndex && <meta name="robots" content="noindex, follow" />}

      <meta property="og:site_name" content="CVAR Lab" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={img} />
      <meta property="og:locale" content="vi_VN" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={img} />

      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}

      {blocks.map((block, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block).replace(/</g, "\\u003c") }}
        />
      ))}
    </Head>
  );
}
