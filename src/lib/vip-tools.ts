export type VipTool = {
  id: "photoshop" | "illustrator" | "premiere";
  name: string;
  short: string;
  badge: string;
  tagline: string;
  description: string;
  vibe: string;
  features: string[];
  className: string;
};

export const vipTools: VipTool[] = [
  {
    id: "photoshop",
    name: "Adobe Photoshop",
    short: "Ps",
    badge: "VIP · Photo & Composite",
    tagline: "Pixel craft for brands that need polish",
    description:
      "Retouching, composites, social visuals, and campaign key art — built in Photoshop with layer-clean workflows companies can reuse.",
    vibe: "Blue studio · layers · masks · high-end stills",
    features: [
      "Product & portrait retouch",
      "Social & ad key visuals",
      "Texture, lighting & color grade",
      "Print-ready exports",
    ],
    className: "vip-photoshop",
  },
  {
    id: "illustrator",
    name: "Adobe Illustrator",
    short: "Ai",
    badge: "VIP · Vector & Identity",
    tagline: "Sharp marks, scalable systems",
    description:
      "Logos, icons, packaging outlines, and brand marks drawn in Illustrator so every curve stays crisp from favicon to billboard.",
    vibe: "Orange studio · vectors · bezier · brand systems",
    features: [
      "Logo & brand mark design",
      "Icon sets & patterns",
      "Packaging dielines",
      "SVG / print vector files",
    ],
    className: "vip-illustrator",
  },
  {
    id: "premiere",
    name: "Adobe Premiere Pro",
    short: "Pr",
    badge: "VIP · Edit & Timeline",
    tagline: "Cuts with rhythm for company stories",
    description:
      "Reels, ads, and company films edited in Premiere Pro — paced timelines, captions, and delivery-ready exports for every channel.",
    vibe: "Purple studio · timeline · cuts · motion titles",
    features: [
      "Short-form & promo edits",
      "Multi-cam / event cuts",
      "Captions & title packs",
      "Vertical + landscape masters",
    ],
    className: "vip-premiere",
  },
];
