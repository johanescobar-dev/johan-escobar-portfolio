import { base } from "@/content/site";
export const dynamic = "force-static";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: base + "/sitemap.xml",
  };
}
