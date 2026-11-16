import type { GetServerSideProps } from "next";

const SITE = "https://visionlab.ai.vn";
const API = process.env.NEXT_PUBLIC_API_URL || "https://api.visionlab.ai.vn/api";

type SitemapItem = { path: string; lastmod?: string };

// Chỉ khai báo các URL trả 200. Các route redirect (/publication, /member)
// không đưa vào sitemap để tránh bị Google xếp vào "Page with redirect".
const STATIC_PAGES: Array<{ path: string; priority: string; changefreq: string }> = [
  { path: "", priority: "1.0", changefreq: "weekly" },
  { path: "/about", priority: "0.9", changefreq: "monthly" },
  { path: "/news", priority: "0.9", changefreq: "daily" },
  { path: "/products", priority: "0.9", changefreq: "weekly" },
  { path: "/publication/international", priority: "0.8", changefreq: "weekly" },
  { path: "/publication/domestic", priority: "0.8", changefreq: "weekly" },
  { path: "/research", priority: "0.7", changefreq: "monthly" },
  { path: "/member/faculty", priority: "0.7", changefreq: "monthly" },
  { path: "/member/student", priority: "0.7", changefreq: "monthly" },
  { path: "/member/alumni", priority: "0.6", changefreq: "monthly" },
  { path: "/contact", priority: "0.5", changefreq: "yearly" },
  { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/terms-of-service", priority: "0.3", changefreq: "yearly" },
  { path: "/accessibility", priority: "0.3", changefreq: "yearly" },
];

const normalizeDate = (value: unknown): string | undefined => {
  if (typeof value !== "string" || value.length < 10) return undefined;
  const candidate = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return undefined;
  if (candidate.startsWith("0001")) return undefined;
  return candidate;
};

function collectPaths(node: unknown, out: SitemapItem[]): SitemapItem[] {
  if (Array.isArray(node)) {
    node.forEach((item) => collectPaths(item, out));
    return out;
  }

  if (node && typeof node === "object") {
    const record = node as {
      slug?: unknown;
      id?: unknown;
      title?: unknown;
      updatedAt?: unknown;
      createdAt?: unknown;
      publishedDate?: unknown;
    };

    const lastmod =
      normalizeDate(record.updatedAt) ||
      normalizeDate(record.createdAt) ||
      normalizeDate(record.publishedDate);

    if (typeof record.slug === "string" && record.slug.length > 0) {
      out.push({ path: record.slug, lastmod });
      return out;
    }

    if (typeof record.id === "string" && record.id.length > 0 && record.title) {
      out.push({ path: record.id, lastmod });
      return out;
    }

    Object.values(record).forEach((value) => collectPaths(value, out));
  }

  return out;
}

async function getPaths(resource: string): Promise<SitemapItem[]> {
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
    ...news.map((item) => entry(`${SITE}/news/${item.path}`, "weekly", "0.8", item.lastmod)),
    ...publications.map((item) => entry(`${SITE}/publication/${item.path}`, "monthly", "0.7", item.lastmod)),
    ...products.map((item) => entry(`${SITE}/products/${item.path}`, "monthly", "0.7", item.lastmod)),
    ...members.map((item) => entry(`${SITE}/member/${item.path}`, "monthly", "0.5", item.lastmod)),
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
