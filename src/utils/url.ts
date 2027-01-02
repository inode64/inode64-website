const siteUrl = import.meta.env.SITE.replace(/\/$/, "");

// Pages refer to the organization declared in Layout.astro by this identifier.
export const organizationId = `${siteUrl}#organization`;
export const websiteId = `${siteUrl}#website`;

// The blog has no page of its own at /blog/: it opens on the first page of the list.
export const blogPath = "/blog/1/";
export const blogSearchPath = "/blog/buscar/";

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).href;
}
