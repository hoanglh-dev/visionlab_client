import type { GetServerSideProps } from 'next';
import { useEffect, useMemo, useState } from 'react';
import { getProducts, Product } from '@/pages/api/products';
import { motion } from 'framer-motion';
import { FiSearch, FiExternalLink, FiCalendar, FiArrowRight } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/router';
import Seo, { SITE_URL } from '@/components/Seo';
import { getEmbedInfo } from '@/lib/media';
import VideoPreview from '@/components/products/VideoPreview';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.visionlab.ai.vn/api';

const sortNewestFirst = (items: Product[]) =>
  [...items].sort((a, b) => {
    const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tb - ta;
  });

export default function ProductsPage({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (initialProducts.length > 0) return;

    const fetchProducts = async () => {
      try {
        const response = await getProducts();
        setProducts(sortNewestFirst(response.data ?? []));
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (product) =>
        (product.title || '').toLowerCase().includes(q) ||
        (product.description || '').toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const formatDate = (value?: string) => {
    if (!value) return null;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: '2-digit' });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };

  const itemVariants = {
    hidden: { y: 16, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.4 } },
  };

  return (
    <>
      <Seo
        title="Research Products | CVAR Lab"
        description="Research products and applied projects from CVAR Lab: computer vision, AI and software systems built by our members and students."
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Research Products | CVAR Lab',
          url: `${SITE_URL}/products`,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: products.length,
            itemListElement: products.map((product, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: product.title || 'Untitled product',
              url: `${SITE_URL}/products/${product.slug || product.id}`,
            })),
          },
        }}
      />

      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Our Research Products
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover our innovative solutions and research products that are shaping the future of technology
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md mx-auto">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Danh sách: hiển thị đầy đủ nội dung + video preview ngay trong list */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-lg border bg-card p-6 animate-pulse space-y-3">
                <div className="h-6 bg-muted rounded w-1/3" />
                <div className="h-4 bg-muted rounded w-full" />
                <div className="h-4 bg-muted rounded w-5/6" />
                <div className="h-40 bg-muted rounded w-full" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            className="space-y-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {filteredProducts.map((product) => {
              const created = formatDate(product.createdAt);
              const embed = getEmbedInfo(product.productUrl);

              return (
                <motion.article
                  key={product.id}
                  variants={itemVariants}
                  className="group rounded-lg border bg-card p-5 md:p-6 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-lg md:text-xl font-semibold leading-snug group-hover:text-primary transition-colors">
                      <Link href={`/products/${product.slug || product.id}`}>
                        {product.title || 'Untitled product'}
                      </Link>
                    </h2>
                    {created && (
                      <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap pt-1">
                        <FiCalendar className="h-3.5 w-3.5" />
                        {created}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-muted-foreground leading-relaxed whitespace-pre-line break-words">
                    {product.description || 'No description provided.'}
                  </p>

                  {embed && (
                    <VideoPreview
                      kind={embed.kind}
                      src={embed.src}
                      videoId={embed.videoId}
                      ratio={embed.ratio}
                      title={product.title || 'Product'}
                    />
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                    {product.productUrl && (
                      <a
                        href={product.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-primary hover:underline"
                      >
                        <FiExternalLink className="h-4 w-4" />
                        {embed ? 'Open source link' : 'Project link'}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => router.push(`/products/${product.slug || product.id}`)}
                      className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
                    >
                      Details
                      <FiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                    {created && (
                      <span className="md:hidden inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <FiCalendar className="h-3.5 w-3.5" />
                        {created}
                      </span>
                    )}
                  </div>
                </motion.article>
              );
            })}

            {filteredProducts.length === 0 && (
              <div className="text-center py-16">
                <h3 className="text-2xl font-semibold mb-2">No Products Found</h3>
                <p className="text-muted-foreground">
                  {searchQuery
                    ? 'No products match your search criteria.'
                    : 'We are currently working on new products. Please check back later.'}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

  try {
    const res = await fetch(`${API_BASE}/product`, { headers: { Accept: 'application/json' } });
    if (!res.ok) return { props: { initialProducts: [] } };
    const json = await res.json();
    const products: Product[] = Array.isArray(json?.data) ? json.data : [];
    return { props: { initialProducts: sortNewestFirst(products) } };
  } catch {
    return { props: { initialProducts: [] } };
  }
};