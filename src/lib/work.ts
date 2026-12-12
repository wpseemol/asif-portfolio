export type WorkCategory =
  | "Digital Marketing"
  | "Graphic Design"
  | "Video Production"
  | "UI/UX Design"
  | "Branding";

export type WorkItem = {
  slug: string;
  title: string;
  category: WorkCategory;
  year: string;
  summary: string;
  cover: string;
  images: string[];
  tags: string[];
};

const BEHANCE_PROFILE = "https://www.behance.net/asifiqbalsuzon";

function projectImages(slug: string, count: number, ext: "jpg" | "png" = "jpg") {
  return Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return `/projects/${slug}/${slug}-${n}.${ext}`;
  });
}

export const workCategories: Array<WorkCategory | "All"> = [
  "All",
  "Graphic Design",
  "Branding",
  "Digital Marketing",
  "Video Production",
  "UI/UX Design",
];

export const workItems: WorkItem[] = [
  {
    slug: "brand-guidelines",
    title: "Brand Guidelines",
    category: "Branding",
    year: "2025",
    summary:
      "Full identity manual — logo system, typography, color, and application rules for a painting brand.",
    cover: "/projects/brand-guidelines/brand-guidelines-01.jpg",
    images: projectImages("brand-guidelines", 33),
    tags: ["Brand Guidelines", "Logo", "Color System"],
  },
  {
    slug: "minimalist-logo-design",
    title: "Minimalist Logo Design",
    category: "Branding",
    year: "2025",
    summary:
      "Clean mark explorations and final logo lockups with nature-led forms and modern type.",
    cover: "/projects/minimalist-logo-design/minimalist-logo-design-01.jpg",
    images: projectImages("minimalist-logo-design", 30),
    tags: ["Logo", "Identity", "Minimal"],
  },
  {
    slug: "phone-repair-social-media",
    title: "Phone Repair Social Media",
    category: "Digital Marketing",
    year: "2025",
    summary:
      "Product-led social creatives and ad posts for phone repair and accessory campaigns.",
    cover: "/projects/phone-repair-social-media/phone-repair-social-media-01.jpg",
    images: projectImages("phone-repair-social-media", 10),
    tags: ["Social Media", "Ad Creatives", "Product"],
  },
  {
    slug: "social-media-product-design",
    title: "Social Media Product Design",
    category: "Digital Marketing",
    year: "2025",
    summary:
      "Scroll-stopping product posts built for feed ads, offers, and launch content.",
    cover:
      "/projects/social-media-product-design/social-media-product-design-01.jpg",
    images: projectImages("social-media-product-design", 10),
    tags: ["Social Media", "Product Ads", "Content"],
  },
  {
    slug: "social-media-food-poster",
    title: "Social Media Food Poster",
    category: "Digital Marketing",
    year: "2025",
    summary:
      "Food and F&B posters designed for Instagram, Facebook, and promo campaigns.",
    cover: "/projects/social-media-food-poster/social-media-food-poster-01.jpg",
    images: projectImages("social-media-food-poster", 7),
    tags: ["Poster", "Food", "Social"],
  },
  {
    slug: "course-image-design",
    title: "Course Image Design",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Course thumbnails and cover images for education marketing and online learning offers.",
    cover: "/projects/course-image-design/course-image-design-01.jpg",
    images: projectImages("course-image-design", 20),
    tags: ["Course", "Thumbnail", "Education"],
  },
  {
    slug: "thumbnail-design",
    title: "Thumbnail Design",
    category: "Graphic Design",
    year: "2025",
    summary:
      "High-contrast YouTube and content thumbnails built to lift click-through.",
    cover: "/projects/thumbnail-design/thumbnail-design-01.jpg",
    images: projectImages("thumbnail-design", 14),
    tags: ["Thumbnail", "YouTube", "Content"],
  },
  {
    slug: "custom-banners",
    title: "Custom Banners",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Web and campaign banners for promotions, retail, and digital advertising.",
    cover: "/projects/custom-banners/custom-banners-01.jpg",
    images: projectImages("custom-banners", 26),
    tags: ["Banner", "Ads", "Web"],
  },
  {
    slug: "campaign-poster-design",
    title: "Campaign Poster Design",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Campaign posters with strong hierarchy for print and social distribution.",
    cover: "/projects/campaign-poster-design/campaign-poster-design-01.jpg",
    images: projectImages("campaign-poster-design", 20),
    tags: ["Poster", "Campaign", "Print"],
  },
  {
    slug: "aiib-free-up-campaign",
    title: "AIIB Free Up Campaign",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Advocacy poster system for a campaign launch — bold type and clear messaging.",
    cover: "/projects/aiib-free-up-campaign/aiib-free-up-campaign-01.jpg",
    images: projectImages("aiib-free-up-campaign", 8),
    tags: ["Poster", "Campaign", "Advocacy"],
  },
  {
    slug: "neither-clean-nor-green",
    title: "Neither Clean NOR Green",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Publication design for an environmental report — layouts, maps, and editorial pacing.",
    cover: "/projects/neither-clean-nor-green/neither-clean-nor-green-01.jpg",
    images: projectImages("neither-clean-nor-green", 50),
    tags: ["Publication", "Editorial", "Report"],
  },
  {
    slug: "newspaper-design",
    title: "Newspaper Design",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Editorial newspaper spreads with clear grid, type, and photo hierarchy.",
    cover: "/projects/newspaper-design/newspaper-design-01.jpg",
    images: projectImages("newspaper-design", 7),
    tags: ["Editorial", "Print", "Layout"],
  },
  {
    slug: "book-cover-design",
    title: "Book Cover Design",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Book covers with memorable composition, type, and genre-fit visual direction.",
    cover: "/projects/book-cover-design/book-cover-design-01.jpg",
    images: projectImages("book-cover-design", 10),
    tags: ["Book Cover", "Print", "Typography"],
  },
  {
    slug: "power-generation-infographic",
    title: "Power Generation Infographic",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Data-led infographic explaining power generation for campaigns and publications.",
    cover:
      "/projects/power-generation-infographic/power-generation-infographic-01.png",
    images: projectImages("power-generation-infographic", 5, "png"),
    tags: ["Infographic", "Data", "Energy"],
  },
  {
    slug: "publication-map-design",
    title: "Publication Map Design",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Custom maps designed for reports and publication storytelling.",
    cover: "/projects/publication-map-design/publication-map-design-01.jpg",
    images: projectImages("publication-map-design", 2),
    tags: ["Map", "Publication", "Infographic"],
  },
  {
    slug: "rolex-stand-banner",
    title: "Rolex Stand Banner Design",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Luxury retail stand banners for watch and diamond display environments.",
    cover: "/projects/rolex-stand-banner/rolex-stand-banner-01.jpg",
    images: projectImages("rolex-stand-banner", 8),
    tags: ["Banner", "Retail", "Luxury"],
  },
  {
    slug: "mini-churros-product",
    title: "MINI Churros Product Design",
    category: "Branding",
    year: "2025",
    summary:
      "Product and packaging visuals for a snack brand — shelf appeal and brand tone.",
    cover: "/projects/mini-churros-product/mini-churros-product-01.png",
    images: projectImages("mini-churros-product", 3, "png"),
    tags: ["Packaging", "Product", "Food"],
  },
  {
    slug: "promotional-pen-design",
    title: "Promotional Pen Design",
    category: "Branding",
    year: "2025",
    summary:
      "Custom promotional pen mockups for brand merchandise and client gifts.",
    cover: "/projects/promotional-pen-design/promotional-pen-design-01.jpg",
    images: projectImages("promotional-pen-design", 1),
    tags: ["Merchandise", "Mockup", "Promo"],
  },
  {
    slug: "tshirt-design",
    title: "T-Shirt Design",
    category: "Graphic Design",
    year: "2025",
    summary:
      "Apparel graphics and print-ready artwork for merch and campaign drops.",
    cover: "/projects/tshirt-design/tshirt-design-01.jpg",
    images: projectImages("tshirt-design", 8),
    tags: ["Apparel", "Merch", "Print"],
  },
];

export const behanceProfileUrl = BEHANCE_PROFILE;

export function getWorkBySlug(slug: string) {
  return workItems.find((item) => item.slug === slug);
}

export function getWorkByCategory(category: WorkCategory | "All") {
  if (category === "All") return workItems;
  return workItems.filter((item) => item.category === category);
}
