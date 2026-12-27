import type { NextConfig } from "next";

import catalogue from './catalogue-v2/public/site.json';

const nextConfig: NextConfig = {
  async redirects(){return catalogue.routeRedirects.map(r=>({source:r.source_path,destination:r.destination,permanent:false}));},
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "covers.openlibrary.org" },
      { protocol: "https", hostname: "image.tmdb.org" },
    ],
  },
  async headers() {
    const contentSecurityPolicy = [
      "default-src 'self'",
      "base-uri 'self'",
      "connect-src 'self'",
      "font-src 'self' data:",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "img-src 'self' data: https://covers.openlibrary.org https://image.tmdb.org",
      "object-src 'none'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "upgrade-insecure-requests",
    ].join("; ");
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    },{source:'/art/:path((?:heroes|character-studies|places|characters|entity-placeholders)/.*)',headers:[{key:'Cache-Control',value:'public, max-age=86400'}]},{source:'/character-search/:file',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},{source:'/art/catalogue-v2/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]}];
  },
};

export default nextConfig;
