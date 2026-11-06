import type { GetServerSideProps } from 'next';

/**
 * /publication là trang điều hướng cũ.
 * Dùng redirect server-side (308) thay vì router.replace để crawler hiểu ngay,
 * tránh Google index một trang rỗng.
 */
export const getServerSideProps: GetServerSideProps = async () => ({
  redirect: {
    destination: '/publication/international',
    permanent: true,
  },
});

export default function PublicationIndexPage() {
  return null;
}
