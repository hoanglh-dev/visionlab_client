import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { legacyRedirects } from "./lib/legacyRedirects";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          {
            // Report-only until the policy is verified in the browser console.
            key: "Content-Security-Policy-Report-Only",
            value:
              "default-src 'self'; img-src 'self' data: https://media.visionlab.ai.vn https://minui.visionlab.ai.vn https://placehold.co; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self' https://api.visionlab.ai.vn https://www.google-analytics.com; frame-src https://www.youtube.com https://drive.google.com; object-src 'none'; base-uri 'self'; form-action 'self'",
          },
        ],
      },
      {
        // llms.txt changes rarely; cache at the edge and in browsers.
        source: "/llms.txt",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
      {
        // Static images rarely change; let browsers and the CDN cache them.
        source: "/:path*.(webp|avif|jpg|jpeg|png|gif|svg|ico)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Ảnh fallback cũ từng bị 404 và được Google ghi nhận.
      { source: "/images/placeholder.jpg", destination: "/placeholder.png", permanent: true },
      { source: "/624.jpg", destination: "/hero.webp", permanent: true },
      // Slug cũ bị cắt ở 90 ký tự (trước khi sửa thuật toán).
      ...legacyRedirects,
    ];
  },
  images: {
    // Ảnh được Next tối ưu theo kích thước hiển thị (AVIF/WebP) thay vì tải nguyên bản.
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 420, 640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Ảnh trên R2 là bất biến sau khi upload -> cache lâu.
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.visionlab.ai.vn',
      },
      {
        protocol: 'https',
        hostname: 'minui.visionlab.ai.vn',
        port: '',
        pathname: '/api/v1/buckets/visionlab/objects/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

export default nextConfig;

if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}
