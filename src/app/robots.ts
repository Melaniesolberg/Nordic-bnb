import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/takk", "/en/thanks", "/es/gracias", "/__forms.html", "/admin", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
