/** Hero + header service highlights (copy aligned with offered services) */
export type HeroService = {
  slug: string;
  number: string;
  title: string;
  blurb: string;
  tone: string;
  badge: string;
};

export const heroServices: HeroService[] = [
  {
    slug: "digital-marketing",
    number: "01",
    title: "Digital Marketing",
    blurb:
      "Social media marketing, content strategy, ad creatives, campaign management, SEO & marketing strategy.",
    tone: "#31a8ff",
    badge: "Dm",
  },
  {
    slug: "graphic-design",
    number: "02",
    title: "Graphic Design",
    blurb:
      "Social media posts, ad banners, posters, packaging design, Amazon listing graphics & marketing materials.",
    tone: "#31a8ff",
    badge: "Ps",
  },
  {
    slug: "video-production",
    number: "03",
    title: "Video Production & Editing",
    blurb:
      "Promotional videos, reels, shorts, UGC ads, motion graphics, product videos & AI video content.",
    tone: "#9999ff",
    badge: "Pr",
  },
  {
    slug: "ui-ux-design",
    number: "04",
    title: "UI/UX Design",
    blurb:
      "Website design, landing pages, mobile app UI, wireframes, prototypes, design systems & SaaS products.",
    tone: "#ff61f6",
    badge: "Xd",
  },
  {
    slug: "branding",
    number: "05",
    title: "Branding & Brand Identity",
    blurb:
      "Logo design, brand guidelines, typography, color systems, packaging & complete brand identity.",
    tone: "#ff9a00",
    badge: "Ai",
  },
];

/** Four services shown in the hero rail (UI/UX lives in header + /services) */
export const heroRailServices = heroServices.filter(
  (s) => s.slug !== "ui-ux-design",
);
