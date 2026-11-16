import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/legacyRedirects";

const nextConfig: NextConfig = {
  reactStrictMode: false,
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
    unoptimized: true,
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
