import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "storage.googleapis.com",
      },
    ],
  },
  // Short address of the team's e-mail footer generator, a static page in public/stopka.
  redirects: async () =>
    await Promise.resolve([
      {
        source: "/stopka",
        destination: "/stopka/index.html",
        permanent: false,
      },
    ]),
  transpilePackages: ["three"],
  typedRoutes: true,
};

const withNextIntl = createNextIntlPlugin();
export default withPayload(withNextIntl(nextConfig));
