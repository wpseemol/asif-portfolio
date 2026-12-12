/** Header mega-menu + service highlights */
export type HeroService = {
  slug: string;
  number: string;
  title: string;
  blurb: string;
  tone: string;
};

export const heroServices: HeroService[] = [
  {
    slug: "digital-marketing",
    number: "01",
    title: "Digital Marketing",
    blurb:
      "Social Media Marketing, Content Strategy, Ad Creatives, Campaign Management, SEO & Marketing Strategy.",
    tone: "#31a8ff",
  },
  {
    slug: "graphic-design",
    number: "02",
    title: "Graphic Design",
    blurb:
      "Social Media Posts, Ad Banners, Posters, Packaging Design, Amazon Listing Graphics & Marketing Materials.",
    tone: "#3d6b58",
  },
  {
    slug: "video-production",
    number: "03",
    title: "Video Production & Editing",
    blurb:
      "Promotional Videos, Reels, Shorts, UGC Ads, Motion Graphics, Product Videos & AI Video Content.",
    tone: "#9999ff",
  },
  {
    slug: "ui-ux-design",
    number: "04",
    title: "UI/UX Design",
    blurb:
      "Website Design, Landing Pages, Mobile App UI, Wireframes, Prototypes, Design Systems & SaaS products.",
    tone: "#ff61f6",
  },
  {
    slug: "branding",
    number: "05",
    title: "Branding & Brand Identity",
    blurb:
      "Logo Design, Brand Guidelines, Typography, Color Systems, Packaging & Complete Brand Identity.",
    tone: "#ff9a00",
  },
];

/** Four services for optional hero rails */
export const heroRailServices = heroServices.filter(
  (s) => s.slug !== "ui-ux-design",
);
