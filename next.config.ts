import type { NextConfig } from 'next'

const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const config: NextConfig = {
  poweredByHeader: false,
  env: { NEXT_PUBLIC_BUILD: (process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now())).slice(0, 12) },
  experimental: { globalNotFound: true },
  async redirects() {
    const go = (lang: string, has?: { type: 'cookie' | 'header'; key: string; value: string }) => ({
      source: '/', destination: `/${lang}`, permanent: false, ...(has ? { has: [has] } : {}),
    })
    return [
      go('fr', { type: 'cookie', key: 'lang', value: 'fr' }),
      go('en', { type: 'cookie', key: 'lang', value: 'en' }),
      go('fr', { type: 'header', key: 'accept-language', value: 'fr.*' }),
      go('en'),
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: security },
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      { source: '/(kalama|fonts)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    ]
  },
}
export default config
