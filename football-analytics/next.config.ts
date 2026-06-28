import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Expose only non-secret, public env variables to the browser.
  // API keys and database credentials are NEVER exposed here.
  env: {
    // Other public environment variables can go here
  },

  // Opt into the experimental server actions budget if needed
  experimental: {},

  // Allow images from external football data providers
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.api-sports.io",
      },
      {
        protocol: "https",
        hostname: "crests.football-data.org",
      },
      {
        protocol: "https",
        hostname: "media.api-football.com",
      },
    ],
  },
};

export default nextConfig;
