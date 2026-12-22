import { afterEach, describe, expect, it, vi } from 'vitest';
import { detailPageRedirect } from './slugRedirect';

const guid = '123e4567-e89b-12d3-a456-426614174000';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('detailPageRedirect', () => {
  it('redirects a GUID URL to the record slug', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => ({ data: { slug: 'my-paper' } }) }))
    );

    const handler = detailPageRedirect('publication', '/publication');
    const result = await handler({ params: { id: guid } } as any);

    expect(result).toEqual({
      redirect: { destination: '/publication/my-paper', permanent: true },
    });
  });

  it('passes a slug URL through without calling the API', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const handler = detailPageRedirect('publication', '/publication');
    const result = await handler({ params: { id: 'my-paper' } } as any);

    expect(result).toEqual({ props: {} });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('falls back when the API has no slug', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));

    const handler = detailPageRedirect('member', '/members');
    const result = await handler({ params: { id: guid } } as any);

    expect(result).toEqual({ props: {} });
  });
});
