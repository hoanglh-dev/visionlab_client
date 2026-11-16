export type PublicationGroups = Record<string, any[]>;

/**
 * API trả về [{ key: year, value: { [typeName]: Publication[] } }].
 * Chuyển thành { "2025 - International conferences": Publication[] } để render.
 */
export function groupPublicationsByYearAndType(data: any[]): {
  groups: PublicationGroups;
  years: number[];
} {
  const groups: PublicationGroups = {};
  const years = new Set<number>();

  (Array.isArray(data) ? data : []).forEach((yearGroup) => {
    const year = yearGroup?.key;
    if (year === undefined || year === null) return;
    years.add(Number(year));

    Object.entries(yearGroup?.value || {}).forEach(([typeName, pubs]) => {
      if (!Array.isArray(pubs)) return;
      const key = `${year} - ${typeName}`;
      groups[key] = [...(groups[key] || []), ...pubs];
    });
  });

  return {
    groups,
    years: Array.from(years)
      .filter((y) => Number.isFinite(y))
      .sort((a, b) => b - a),
  };
}
