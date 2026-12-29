import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const crmPermissionsHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(self)" },
  { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async rewrites() {
    return [
      { source: "/member/login", destination: "/crm/auth.html" },
      { source: "/auth", destination: "/crm/auth.html" },
      { source: "/member/portal", destination: "/crm/member-dashboard.html" },
      { source: "/member-dashboard", destination: "/crm/member-dashboard.html" },
      { source: "/admin-login", destination: "/crm/admin-login.html" },
      { source: "/admin-dashboard", destination: "/crm/admin-dashboard.html" },
      { source: "/attendance", destination: "/crm/attendance.html" },
      { source: "/celebration-form", destination: "/crm/celebration-form.html" },
      { source: "/card-preview", destination: "/crm/card-preview.html" },
      { source: "/employee-dashboard-preview", destination: "/crm/employee-dashboard-preview.html" },
      { source: "/verify", destination: "/crm/verify.html" },
    ];
  },
  async headers() {
    return [
      {
        source: "/videos/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/crm/:path*",
        headers: crmPermissionsHeaders,
      },
      {
        source: "/attendance",
        headers: crmPermissionsHeaders,
      },
      {
        source: "/admin-dashboard",
        headers: crmPermissionsHeaders,
      },
      {
        source: "/admin-login",
        headers: crmPermissionsHeaders,
      },
      {
        source: "/member/:path*",
        headers: crmPermissionsHeaders,
      },
    ];
  },
};

export default nextConfig;
