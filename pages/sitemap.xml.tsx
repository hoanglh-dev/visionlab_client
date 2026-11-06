import type { GetServerSideProps } from "next";

const SITE = "https://visionlab.ai.vn";
const API = process.env.NEXT_PUBLIC_API_URL || "https://api.visionlab.ai.vn/api";

const STATIC_PAGES: Array<{ path: string; priority: string; changefreq: string }> = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/news", priority: "0.9", changefreq: "daily" },
  { path: "/products", priority: "0.9", changefreq: "weekly" },
  { path: "/publication", priority: "0.9", changefreq: "weekly" },
  { path: "/publication/international", priority: "0.8", changefreq: "weekly" },
  { path: "/publication/domestic", priority: "0.8", changefreq: "weekly" },
  { path: "/research", priority: "0.7", changefreq: "monthly" },
  { path: "/member", priority: "0.7", changefreq: "monthly" },
  { path: "/member/faculty", priority: "0.7", changefreq: "monthly" },
  { path: "/member/student", priority: "0.7", changefreq: "monthly" },
  { path: "/member/alumni", priority: "0.6", changefreq: "monthly" },
  { path: "/contact", priority: "0.5", changefreq: "yearly" },
  { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/terms-of-service", priority: "0.3", changefreq: "yearly" },
  { path: "/accessibility", priority: "0.3", changefreq: "yearly" },
];

function collectPaths(node: unknown, out: string[]): string[] {
  if (Array.isArray(node)) {
    node.forEach((item) => collectPaths(item, out));
    return out;
  }

  if (node && typeof node === "object") {
    const record = node as { slug?: unknown; id?: unknown; title?: unknown };
    if (typeof record.slug === "string" && record.slug.length > 0) {
      out.push(record.slug);
      return out;
    }
    if (typeof record.id === "string" && record.id.length > 0 && record.title) {
      out.push(record.id);
      return out;
    }
    Object.values(record).forEach((value) => collectPaths(value, out));
  }

  return out;
}

async function getPaths(resource: string): Promise<string[]> {
  try {
    const res = await fetch(`${API}/${resource}?t=${Date.now()}`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return collectPaths(json?.data, []);
  } catch {
    return [];
  }
}

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const entry = (loc: string, changefreq: string, priority: string, lastmod?: string) =>
  [
    "  <url>",
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [news, publications, products, members] = await Promise.all([
    getPaths("news"),
    getPaths("publication"),
    getPaths("product"),
    getPaths("member"),
  ]);

  const urls: string[] = [
    ...STATIC_PAGES.map((page) => entry(`${SITE}${page.path}`, page.changefreq, page.priority)),
    ...news.map((id) => entry(`${SITE}/news/${id}`, "monthly", "0.8")),
    ...publications.map((id) => entry(`${SITE}/publication/${id}`, "monthly", "0.7")),
    ...products.map((id) => entry(`${SITE}/products/${id}`, "monthly", "0.7")),
    ...members.map((id) => entry(`${SITE}/member/${id}`, "monthly", "0.5")),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
  ].join("\n");

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.write(xml);
  res.end();

  return { props: {} };
};

export default function Sitemap() {
  return null;
}
