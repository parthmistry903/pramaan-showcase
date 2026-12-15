// Astro builds the showcase as one static page (dist/), which Cloudflare Pages serves as is.
import { defineConfig } from "astro/config";

export default defineConfig({
  // The public URL, used for the canonical link and the absolute og:image URL. Change it with the custom domain.
  site: "https://pramaan-showcase.pages.dev",
  devToolbar: { enabled: false },
  build: { inlineStylesheets: "auto" },
});
