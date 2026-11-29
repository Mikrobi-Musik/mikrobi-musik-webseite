import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/song", "/song/", "/api", "/api/"],
      },
    ],
    sitemap: "https://www.mikrobi-musik.de/sitemap.xml",
  }
}