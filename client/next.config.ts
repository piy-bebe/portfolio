import type { NextConfig } from 'next';

const api = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000');

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: api.protocol.replace(':', '') as 'http' | 'https',
        hostname: api.hostname,
        port: api.port,
        pathname: '/uploads/**',
      },
    ],
    // В Next 16 оптимизатор по умолчанию не ходит на локальные адреса (localhost).
    // Разрешаем только в dev. В проде API на домене, это не нужно.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === 'development',
  },
};

export default nextConfig;
