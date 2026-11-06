import type { GetServerSideProps } from 'next';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.visionlab.ai.vn/api';
const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const detailPageRedirect = (
  resource: 'product' | 'publication' | 'member',
  basePath: string
): GetServerSideProps =>
  async ({ params }) => {
    const id = typeof params?.id === 'string' ? params.id : '';

    // URL cũ dạng GUID -> 308 sang slug tương ứng.
    if (GUID_RE.test(id)) {
      try {
        const res = await fetch(`${API_BASE}/${resource}/${id}`, {
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          const json = await res.json();
          const slug: string | undefined = json?.data?.slug;
          if (slug) {
            return { redirect: { destination: `${basePath}/${slug}`, permanent: true } };
          }
        }
      } catch {
        // ignore: render bình thường
      }
    }

    return { props: {} };
  };
