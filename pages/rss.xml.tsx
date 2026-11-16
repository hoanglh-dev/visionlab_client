import type { GetServerSideProps } from "next";

const SITE = "https://visionlab.ai.vn";
const API = process.env.NEXT_PUBLIC_API_URL || "https://api.visionlab.ai.vn/api";

type NewsItem = {
  id?: string;
  slug?: string | null;
  title?: string;
  shortDescription?: string | null;
  content?: string | null;
  publishedDate?: string;
  createdAt?: string;
};

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const toDate = (value?: string): Date | null => {
  if (!value || value.startsWith("0001")) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const snippet = (item: NewsItem) => {
  const raw = item.shortDescription || item.content || "";
  const clean = raw.replace(/\s+/g, " ").trim();
  return clean.length > 300 ? `${clean.slice(0, 297)}…` : clean;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  let items: NewsItem[] = [];

  try {
    const response = await fetch(`${API}/news`, { headers: { Accept: "application/json" } });
    if (response.ok) {
      const json = await response.json();
      items = Array.isArray(json?.data) ? json.data.slice(0, 50) : [];
    }
  } catch {
    items = [];
  }

  const entries = items
    .filter((item) => item.title)
    .map((item) => {
      const slug = item.slug || item.id || "";
      const link = `${SITE}/news/${slug}`;
      const date = toDate(item.publishedDate) || toDate(item.createdAt);
      return [
        "    <item>",
        `      <title>${escapeXml(item.title || "")}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        date ? `      <pubDate>${date.toUTCString()}</pubDate>` : null,
        `      <description>${escapeXml(snippet(item))}</description>`,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    });

  const lastBuild = toDate(items[0]?.publishedDate) || toDate(items[0]?.createdAt) || new Date();

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>CVAR Lab — News</title>",
    `    <link>${SITE}/news</link>`,
    "    <description>Research news, publications and events from CVAR Lab.</description>",
    "    <language>vi-VN</language>",
    `    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />`,
    ...entries,
    "  </channel>",
    "</rss>",
  ].join("\n");

  res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=3600");
  res.write(xml);
  res.end();

  return { props: {} };
};

export default function RssFeed() {
  return null;
}
