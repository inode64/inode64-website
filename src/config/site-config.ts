export const siteConfig = {
  title: "INODE64",
  description: "Empresa experta en soluciones informáticas de software libre.",
  legalName: "INODE64 Alternativas Informáticas",
  locale: "es_ES",
  language: "es-ES",
  twitterHandle: "@inode64",
};

const tagNumber = (import.meta.env.GTAG_NUMBER ?? "").trim();

// Empty unless the variable holds a Tag Manager container, so the legal texts only mention it when it loads.
export const tagManagerId = /^GTM-[A-Z0-9]+$/i.test(tagNumber) ? tagNumber : "";
