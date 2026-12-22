// The site of fine: a landing page (src/pages) and the documentation (Starlight, src/content/docs),
// in English (root) and Italian (/it/). Published on GitHub Pages by .github/workflows/site.yml.
import { defineConfig, passthroughImageService } from "astro/config";
import starlight from "@astrojs/starlight";

export const SITE = "https://giovamuge.github.io";
export const BASE = "/fine";
const REPO = "https://github.com/giovamuge/fine";

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: "always",
  // Screenshots are already WebP at the size they are shown: no sharp needed.
  image: { service: passthroughImageService() },
  integrations: [
    starlight({
      title: "fine",
      description: "Personal finance on your own bank data, read by the AI you already use: what's left to spend, budgets, automatic categorization. Self-hosted, local, open source.",
      logo: { src: "./src/assets/logo.svg", replacesTitle: false, alt: "" },
      favicon: "/favicon.svg",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        it: { label: "Italiano", lang: "it" },
      },
      social: [{ icon: "github", label: "GitHub", href: REPO }],
      editLink: { baseUrl: `${REPO}/edit/main/site/` },
      lastUpdated: true,
      customCss: ["./src/styles/docs.css"],
      head: [
        { tag: "meta", attrs: { property: "og:image", content: `${SITE}${BASE}/og.png` } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
        { tag: "meta", attrs: { name: "twitter:image", content: `${SITE}${BASE}/og.png` } },
      ],
      sidebar: [
        {
          label: "Start",
          translations: { it: "Inizia" },
          items: [
            { slug: "docs", label: "Introduction", translations: { it: "Introduzione" } },
            { slug: "docs/install", label: "Install", translations: { it: "Installazione" } },
            { slug: "docs/setup", label: "Connect your bank", translations: { it: "Collega la banca" } },
            { slug: "docs/connect-ai", label: "Connect your AI", translations: { it: "Collega la tua AI" } },
          ],
        },
        {
          label: "Use",
          translations: { it: "Uso" },
          items: [
            { slug: "docs/tools", label: "Tools and prompts", translations: { it: "Strumenti e prompt" } },
            { slug: "docs/left-to-spend", label: "Left to spend", translations: { it: "Il disponibile" } },
            { slug: "docs/budgets", label: "Budgets", translations: { it: "Budget" } },
            { slug: "docs/dashboard", label: "Dashboard", translations: { it: "Dashboard" } },
          ],
        },
        {
          label: "Run",
          translations: { it: "Gestione" },
          items: [
            { slug: "docs/scheduling", label: "Scheduling", translations: { it: "Pianificazione" } },
            { slug: "docs/self-hosting", label: "Self-hosting", translations: { it: "Self-hosting" } },
            { slug: "docs/privacy", label: "Privacy and security", translations: { it: "Privacy e sicurezza" } },
            { slug: "docs/development", label: "Development", translations: { it: "Sviluppo" } },
          ],
        },
      ],
    }),
  ],
});
