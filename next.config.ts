import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev overlay badge would sit on top of the cloned page in QA screenshots.
  devIndicators: false,
};

export default nextConfig;
