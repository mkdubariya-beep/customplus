// PURPOSE: Package the standalone runtime and preserve links to the former connection page.
// INPUTS/OUTPUTS: Next.js reads the build settings and redirects /account/connections to /account.
// DEPENDS ON: Next.js App Router.
// USED BY: next dev and next build.
// NOTES: The connection redirect preserves callback parameters.
import type { NextConfig } from "next";

const config: NextConfig = {
  output: "standalone",
  redirects() {
    return [{ source: "/account/connections", destination: "/account", permanent: false }];
  },
};
export default config;
