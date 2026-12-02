import type { MetadataRoute } from "next";
import { bundles } from "@/lib/bundles";
import { skills, slugOf } from "@/lib/catalog";
import { LANGS } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url.replace(/\/$/, "");
  const paths = ["", "bundles/", "requests/", "about/", "terms/", "privacy/", "contact/", ...bundles.map((b) => `bundles/${b.slug}/`), ...skills.map((s) => `skills/${slugOf(s)}/`)];
  return LANGS.flatMap((lang) => paths.map((p) => ({ url: `${base}/${lang}/${p}`, changeFrequency: "weekly" as const })));
}
