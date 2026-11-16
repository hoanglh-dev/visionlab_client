import type { GetServerSideProps } from "next";
import Seo, { SITE_URL } from "@/components/Seo";
import { breadcrumbJsonLd } from "@/lib/breadcrumbs";
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiExternalLink, FiCalendar, FiYoutube, FiFile } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { getProductById } from '@/pages/api/products';
import { Product } from '@/pages/api/products';

// Helper function to check if URL is YouTube
const isYoutubeUrl = (url: string) => {
  return url.includes('youtube.com') || url.includes('youtu.be');
};

// Helper function to get YouTube video ID
const getYoutubeVideoId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

// Helper function to check if URL is Google Drive
const isGoogleDriveUrl = (url: string) => {
  return url.includes('drive.google.com');
};

// Helper function to convert Google Drive URL to embed URL
const getGoogleDriveEmbedUrl = (url: string) => {
  if (url.includes('/file/d/')) {
    const fileId = url.split('/file/d/')[1].split('/')[0];
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  return url;
};

export default function ProductDetailPage({ initialProduct }: { initialProduct: Product | null }) {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState<Product | null>(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProduct && (initialProduct.id === id || initialProduct.slug === id)) {
      return;
    }

    const fetchProduct = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const response = await getProductById(id as string);
        if (response.isSuccess) {
          setProduct(response.data);
        } else {
          setError('Product not found');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Failed to load product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, initialProduct]);

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
          <div className="h-64 bg-muted rounded"></div>
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded w-full"></div>
            <div className="h-4 bg-muted rounded w-5/6"></div>
            <div className="h-4 bg-muted rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="text-muted-foreground mb-8">{error || 'Product not found'}</p>
          <Button onClick={handleBack} variant="outline">
            <FiArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  const renderProductLink = () => {
    if (!product.productUrl) return null;

    if (isYoutubeUrl(product.productUrl)) {
      const videoId = getYoutubeVideoId(product.productUrl);
      if (!videoId) return null;

      return (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold mb-4">Video Preview</h2>
          <div className="aspect-video w-full overflow-hidden rounded-lg border bg-muted shadow-lg">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
          <a
            href={product.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 hover:underline group"
          >
            <FiYoutube className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            Watch on YouTube
          </a>
        </div>
      );
    }

    if (isGoogleDriveUrl(product.productUrl)) {
      const embedUrl = getGoogleDriveEmbedUrl(product.productUrl);
      return (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold mb-4">Document Preview</h2>
          <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border bg-muted shadow-lg">
            <iframe
              src={embedUrl}
              title="Google Drive preview"
              allow="autoplay"
              className="w-full h-full"
            />
          </div>
          <a
            href={product.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 hover:underline group"
          >
            <FiFile className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            Open in Google Drive
          </a>
        </div>
      );
    }

    return (
      <div>
        <h2 className="text-2xl font-semibold mb-4">Product Link</h2>
        <a
          href={product.productUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 hover:underline group"
        >
          <FiExternalLink className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          Visit Product
        </a>
      </div>
    );
  };

  return (
    <>
      <Seo
        title={`${product.title} | CVAR Lab`}
        description={product.description || undefined}
        type="article"
        jsonLd={[{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: product.title,
          description: product.description || undefined,
          url: `${SITE_URL}/products/${product.slug || product.id}`,
          dateCreated: product.createdAt,
        },
        breadcrumbJsonLd([
          { name: "Home", url: SITE_URL },
          { name: "Products", url: `${SITE_URL}/products` },
          { name: product.title || "Product", url: `${SITE_URL}/products/${product.slug || product.id}` },
        ]),
      ]}
      />

      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Back Button */}
          <Button
            onClick={handleBack}
            variant="ghost"
            className="mb-8 hover:bg-muted"
          >
            <FiArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>

          {/* Product Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {product.title}
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <FiCalendar className="mr-2 h-4 w-4" />
                <span>Created: {new Date(product.createdAt).toLocaleDateString()}</span>
              </div>
              {product.updatedAt && (
                <div className="flex items-center">
                  <FiCalendar className="mr-2 h-4 w-4" />
                  <span>Updated: {new Date(product.updatedAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Product Content */}
          <div className="grid gap-12 md:grid-cols-2">
            {/* Description */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold mb-4">Description</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {product.description}
                </p>
              </div>

              
            </div>

            {/* Preview Section */}
            <div className="space-y-6">
              {/* Product Link/Preview */}
              {renderProductLink()}
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.visionlab.ai.vn/api";
const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const getServerSideProps: GetServerSideProps = async ({ params, res }) => {
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  const id = typeof params?.id === "string" ? params.id : "";
  if (!id) return { notFound: true };

  try {
    const response = await fetch(`${API_BASE}/product/${id}`, {
      headers: { Accept: "application/json" },
    });

    if (response.status === 404) return { notFound: true };
    if (!response.ok) return { props: { initialProduct: null } };

    const json = await response.json();
    const data = json?.data;
    if (!data) return { notFound: true };

    if (GUID_RE.test(id) && data.slug) {
      return { redirect: { destination: `/products/${data.slug}`, permanent: true } };
    }

    return { props: { initialProduct: data } };
  } catch {
    return { props: { initialProduct: null } };
  }
};
