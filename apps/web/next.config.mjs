import path from 'path'
import { fileURLToPath } from 'url'
import withPWA from 'next-pwa'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  transpilePackages: ['@impulse/shared', '@impulse/ui', '@impulse/payments'],
  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@shared/*': path.resolve(__dirname, '../../packages/shared/dist'),
      '@db/*': path.resolve(__dirname, '../../packages/db/dist'),
      '@payments/*': path.resolve(__dirname, '../../packages/payments/dist'),
      '@ui/*': path.resolve(__dirname, '../../packages/ui/dist'),
      '@/components/*': path.resolve(__dirname, './app/components'),
      '@/context': path.resolve(__dirname, './src/context'),
      '@/context/*': path.resolve(__dirname, './src/context'),
      '@/lib/*': path.resolve(__dirname, './src/lib'),
      '@impulse/shared': path.resolve(__dirname, '../../packages/shared/dist'),
      '@impulse/ui': path.resolve(__dirname, '../../packages/ui/dist'),
      '@impulse/payments': path.resolve(__dirname, '../../packages/payments/dist'),
    }

    // Ensure proper resolution of workspace packages
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
    }
  return config
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://api.yookassa.ru https://yookassa.ru wss://aitutor.ru https://api.openai.com",
      "frame-src https://yoomoney.ru https://api.yookassa.ru",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://yoomoney.ru",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
    ].join('; ');

    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/manifest.json',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/icons/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },
}

const pwaConfig = {
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https?.*\/icons\/.*\.(png|svg|jpg|webp|avif)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-icons',
        expiration: { maxEntries: 50, maxAgeSeconds: 30 * 24 * 60 * 60 },
      },
    },
    {
      urlPattern: /^https?.*\/lessons\/.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'lesson-content',
        expiration: { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
      },
    },
    {
      urlPattern: /^https?.*\/api\/lessons\/.*/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'lesson-api',
        expiration: { maxEntries: 100, maxAgeSeconds: 5 * 60 },
        networkTimeoutSeconds: 10,
      },
    },
    {
      urlPattern: /^https?.*\/api\/ai\/.*/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'ai-api',
        expiration: { maxEntries: 50, maxAgeSeconds: 10 * 60 },
        networkTimeoutSeconds: 15,
      },
    },
    {
      urlPattern: /^https?.*\.(png|jpg|jpeg|svg|webp|avif|gif|ico)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-images',
        expiration: { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
      },
    },
    {
      urlPattern: /^https?.*\.(woff|woff2|ttf|eot)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-fonts',
        expiration: { maxEntries: 20, maxAgeSeconds: 365 * 24 * 60 * 60 },
      },
    },
    {
      urlPattern: /^https?.*/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'default',
        expiration: { maxEntries: 100, maxAgeSeconds: 5 * 60 },
        networkTimeoutSeconds: 10,
      },
    },
  ],
  navigateFallback: '/offline',
}

export default withPWA(pwaConfig)(nextConfig)
