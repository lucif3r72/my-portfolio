import { defineConfig } from "astro/config";

// Static output with the same URLs as the original site: /, /work/, /work/<slug>/, /contact/
export default defineConfig({
  site: "https://uxraw.vercel.app",
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  // Keep the markup whitespace exactly as written, so inline text spacing matches the original pages.
  compressHTML: false,
  devToolbar: { enabled: false },
});
