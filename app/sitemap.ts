import type { MetadataRoute } from "next";

import { siteUrl, projects, blogs } from "./data/portfolio";

const staticRoutes = [
  "/experience",
  "/projects",
  "/education",
  "/skills",
  "/blogs",
  "/contact",
];

const projectSlugs = projects.map(project => project.slug);

const blogSlugs = blogs.map(blog => blog.slug);

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },

    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),

    ...projectSlugs.map((slug) => ({
      url: `${siteUrl}/projects/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),

    ...blogSlugs.map((slug) => ({
      url: `${siteUrl}/blogs/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}