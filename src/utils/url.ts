const siteUrl = import.meta.env.SITE.replace(/\/$/, "");

// Pages refer to the organization declared in Layout.astro by this identifier.
export const organizationId = `${siteUrl}#organization`;
export const websiteId = `${siteUrl}#website`;

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).href;
}
