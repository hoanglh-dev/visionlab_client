import type { GetServerSideProps } from 'next';

/**
 * /member là trang điều hướng cũ → chuyển server-side (308) để crawler hiểu ngay.
 */
export const getServerSideProps: GetServerSideProps = async () => ({
  redirect: {
    destination: '/member/faculty',
    permanent: true,
  },
});

export default function MemberIndexPage() {
  return null;
}
