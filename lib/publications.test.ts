import { describe, expect, it } from 'vitest';
import { groupPublicationsByYearAndType } from './publications';

describe('groupPublicationsByYearAndType', () => {
  it('groups by year and type and sorts years newest first', () => {
    const { groups, years } = groupPublicationsByYearAndType([
      { key: 2025, value: { 'International conferences': [{ id: 'a' }], Journals: [{ id: 'b' }] } },
      { key: 2026, value: { 'International conferences': [{ id: 'c' }] } },
    ]);

    expect(years).toEqual([2026, 2025]);
    expect(groups['2025 - International conferences']).toEqual([{ id: 'a' }]);
    expect(groups['2025 - Journals']).toEqual([{ id: 'b' }]);
    expect(groups['2026 - International conferences']).toEqual([{ id: 'c' }]);
  });

  it('ignores malformed groups', () => {
    const { groups, years } = groupPublicationsByYearAndType([
      null,
      { key: null, value: {} },
      { key: 2024, value: { Journals: 'not-an-array' } },
    ] as any);

    expect(groups).toEqual({});
    expect(years).toEqual([2024]);
  });

  it('returns empty output for non-array input', () => {
    expect(groupPublicationsByYearAndType(null as any)).toEqual({ groups: {}, years: [] });
  });
});
