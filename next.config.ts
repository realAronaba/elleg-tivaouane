import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV !== 'production';

// Politique de sécurité du contenu : seules les ressources du site et les polices Google sont autorisées.
// 'unsafe-inline' reste nécessaire pour les scripts d'amorçage de Next.js sur les pages statiques ;
// 'unsafe-eval' n'est ajouté qu'en développement (outils de débogage de React).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(dev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const enTetesSecurite = [
  { key: 'Content-Security-Policy', value: csp },
  // HTTPS obligatoire pendant 2 ans (ignoré par les navigateurs en HTTP local).
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  // Interdit d'afficher le site dans un cadre (clickjacking).
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { unoptimized: true },
  serverExternalPackages: ['pg'],
  // Inscription à l'annuaire : jusqu'à 3 photos de 2 Mo.
  experimental: { serverActions: { bodySizeLimit: '8mb' } },
  async headers() {
    return [
      { source: '/:path*', headers: enTetesSecurite },
      // Le back-office ne doit jamais être mis en cache ni indexé.
      { source: '/admin/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};

export default nextConfig;
