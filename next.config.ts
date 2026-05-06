import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.0.113', '192.168.0.102', '198.18.1.214'],
  // experimental: {
  //   serverActions: {
  //     // 覆盖 Next.js 默认的 1MB Payload 限制，允许通过 Server Actions 提交包含大量图片的富文本内容
  //     bodySizeLimit: '50mb',
  //   },
  // },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'pub-abf451291e7742eb9bfed26841f16d9b.r2.dev',
      },
    ],
  },
};

export default nextConfig;
