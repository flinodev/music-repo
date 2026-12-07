import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { SITE } from "@/config";

export const BLOG_PATH = "src/data/blog";
export const GALLERY_PATH = "src/data/galleries";

const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(SITE.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).default(["others"]),
      ogImage: image().or(z.string()).optional(),
      description: z.string(),
      // SEO opcional por post
      seoTitle: z.string().optional(), // sobreescribe el <title>; si no, "<title> — Letra | music~repo"
      // Sobreescribe SOLO <meta name="description">. `description` se queda
      // como preview de la tarjeta del listado y del RSS.
      seoDescription: z.string().optional(),
      keywords: z.array(z.string()).default([]), // términos de búsqueda (ej. "IECE", "Grupo Abdiel")
      composer: z.string().optional(), // grupo/autor, va al schema MusicComposition
      // Pasajes bíblicos en los que se basa el himno. Se muestran como "Base
      // bíblica" y, al estar en la página, Pagefind los indexa: buscar
      // "torre fuerte" o "Proverbios 18" encuentra el himno aunque la letra no
      // lo diga textual.
      citas: z
        .array(
          z.object({
            ref: z.string(), // "Proverbios 18:10"
            texto: z.string().optional(), // el versículo en Reina-Valera 1960
          })
        )
        .default([]),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      timezone: z.string().optional(),
    }),
});

const galleries = defineCollection({
  loader: glob({ pattern: "**/index.{md,mdx}", base: `./${GALLERY_PATH}` }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDatetime: z.date(),
      draft: z.boolean().optional(),
      coverImage: image().optional(),
      tags: z.array(z.string()).default([]),
    }),
});

export const collections = { blog, galleries };
