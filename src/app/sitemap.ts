import type { MetadataRoute } from "next";

const BASE_URL = "https://cv.ha7ch.com";

// Only the homepage is advertised here. We deliberately do NOT enumerate the
// ~196 /{handle} resume pages: emitting every handle would publish the full
// member roster as a machine-readable list for scrapers to walk (a name +
// email per page). Individual resume pages stay reachable and indexable when
// their owner shares the URL — they are just not broadcast as a directory.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];
}
