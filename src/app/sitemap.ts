import type { MetadataRoute } from "next";
import { getBaseURL } from "~/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL("/login", getBaseURL()).href }];
}
