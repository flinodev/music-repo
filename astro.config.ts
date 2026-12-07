import { defineConfig, envField, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import rehypeSlug from "rehype-slug";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import { SITE } from "./src/config";
import { getThinComposerPaths } from "./src/utils/thinComposerPaths";
import { getPostLastmod } from "./src/utils/sitemapLastmod";
import vercel from '@astrojs/vercel';
import pagefind from 'astro-pagefind';

// Rutas de interprete con pocos himnos: van noindex, asi que tampoco al sitemap.
const thinComposerPaths = getThinComposerPaths();
const postLastmod = getPostLastmod();

// https://astro.build/config
export default defineConfig({
  site: SITE.website,
  // Los enlaces internos (getPath) no llevan slash final y Google ya indexó
  // las URLs sin slash: se fija "never" para que canonical, sitemap y Vercel
  // apunten todos a la misma variante.
  trailingSlash: "never",
  // URLs viejas que ya estaban indexadas (intérpretes renombrados, duplicados).
  redirects: {
    "/interpretes/araceli-castillo-moreno": "/interpretes/araceli-castillo",
    "/interpretes/conjunto-instrumental-phinnes":
      "/interpretes/conjunto-musico-vocal-phinnes",
    // Himno duplicado: se quedó la versión con metadatos completos.
    "/posts/al-amor-de-jesus": "/posts/el-amor-de-jesus",
  },
  adapter: vercel({
    webAnalytics: {
      enabled: true, // set to false when using @vercel/analytics@1.4.0
    },
  }),
  integrations: [
    mdx({
      extendMarkdownConfig: true,
    }),
    sitemap({
      filter: page => {
        if (!SITE.showArchives && page.endsWith("/archives")) return false;
        // Fuera las paginas de interprete que van con noindex.
        const path = new URL(page).pathname.replace(/\/$/, "");
        return !thinComposerPaths.has(path);
      },
      // El sitemap debe declarar exactamente la misma URL que el canonical:
      // host con www y sin slash final.
      serialize: item => {
        const url = new URL(item.url);
        url.host = new URL(SITE.website).host;
        // Quita el slash final salvo en la raíz.
        url.pathname = url.pathname.replace(/(.+)\/$/, "$1");
        const lastmod = postLastmod.get(url.pathname);
        return {
          ...item,
          url: url.href,
          ...(lastmod && { lastmod: lastmod.toISOString() }),
        };
      },
    }),
    pagefind(),
  ],
  markdown: {
    remarkPlugins: [
      [remarkToc, { maxDepth: 3, tight: true, heading: "Tabla de contenidos" }],
      [remarkCollapse, { test: "Tabla de contenidos" }]
    ],
    rehypePlugins: [rehypeSlug],
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      themes: { light: "min-light", dark: "github-dark-default" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
  image: {
    responsiveStyles: true,
    layout: "constrained",
  },
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },

  fonts: [
    {
      name: "Wotfard",
      cssVariable: "--font-wotfard",
      fallbacks: ["sans-serif"],
      provider: fontProviders.local(),
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/wotfard.woff2"],
          },
        ],
      },
    },
    {
      name: "Sriracha",
      cssVariable: "--font-sriracha",
      fallbacks: ["cursive"],
      provider: fontProviders.local(),
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/sriracha.woff2"],
          },
        ],
      },
    },
    {
      name: "Cartograph CF",
      cssVariable: "--font-cartograph",
      fallbacks: ["monospace"],
      provider: fontProviders.local(),
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/cartograph-cf.woff2"],
          },
        ],
      },
    },
    {
      name: "Cascadia Code",
      cssVariable: "--font-cascadia-code",
      fallbacks: ["monospace"],
      provider: fontProviders.local(),
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/cascadia-code.woff2"],
          },
        ],
      },
    },
  ],
});
