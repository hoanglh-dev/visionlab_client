export type Crumb = { name: string; url: string };

/**
 * Sinh JSON-LD BreadcrumbList để Google hiển thị breadcrumb trên kết quả tìm kiếm.
 */
export const breadcrumbJsonLd = (trail: Crumb[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: crumb.url,
  })),
});
