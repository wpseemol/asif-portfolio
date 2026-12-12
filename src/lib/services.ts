export type ServicePackage = {
  name: string;
  price: string;
  timeline: string;
  includes: string[];
};

export type Service = {
  slug: string;
  number: string;
  title: string;
  tagline: string;
  summary: string;
  description: string;
  deliverables: string[];
  tools: string[];
  packages: ServicePackage[];
  demoProjects: {
    title: string;
    client: string;
    result: string;
  }[];
};

export const services: Service[] = [
  {
    slug: "digital-marketing",
    number: "01",
    title: "Digital Marketing",
    tagline: "Campaigns that convert attention into action",
    summary:
      "Social media marketing, content strategy, ad creatives, campaign management, SEO, and marketing strategy.",
    description:
      "I plan and produce digital campaigns that connect design with performance — from content calendars and ad creatives to channel strategy that helps brands grow with clarity.",
    deliverables: [
      "Social media marketing plans",
      "Content strategy & calendars",
      "Ad creatives for Meta & Google",
      "Campaign management support",
      "SEO-friendly page & content direction",
      "Marketing strategy workshops",
    ],
    tools: ["Meta Ads", "Canva Pro", "Photoshop", "Analytics", "Notion"],
    packages: [
      {
        name: "Social Starter",
        price: "From $220 / mo",
        timeline: "Ongoing",
        includes: [
          "8 social creatives / month",
          "Caption drafts",
          "Basic posting plan",
        ],
      },
      {
        name: "Growth Campaign",
        price: "From $520 / mo",
        timeline: "Ongoing",
        includes: [
          "16 creatives + ad variations",
          "Content calendar",
          "Campaign creative direction",
          "Monthly performance notes",
        ],
      },
      {
        name: "Full Funnel Studio",
        price: "From $980 / mo",
        timeline: "Ongoing",
        includes: [
          "Strategy + creative + ads pack",
          "Landing creative support",
          "Priority revisions",
          "Monthly strategy call",
        ],
      },
    ],
    demoProjects: [
      {
        title: "Phone Repair Social Media",
        client: "Phone Tech campaigns",
        result: "Product-led posts for repair & accessory offers",
      },
      {
        title: "Social Media Product Design",
        client: "DTC / retail",
        result: "Feed-ready product ads and launch creatives",
      },
      {
        title: "Food Poster Series",
        client: "F&B brand",
        result: "Promo posters for social and in-store use",
      },
    ],
  },
  {
    slug: "graphic-design",
    number: "02",
    title: "Graphic Design",
    tagline: "Visuals that look intentional and sell the story",
    summary:
      "Social media posts, ad banners, posters, packaging design, Amazon listing graphics, and marketing materials.",
    description:
      "From social posts to packaging and Amazon listing graphics, I design marketing materials that feel on-brand, clear, and ready for print or paid media.",
    deliverables: [
      "Social media posts & carousels",
      "Ad banners & display sets",
      "Posters & campaign key visuals",
      "Packaging & label design",
      "Amazon listing graphics",
      "Marketing collateral (flyers, decks, print)",
    ],
    tools: ["Adobe Photoshop", "Illustrator", "InDesign", "Figma"],
    packages: [
      {
        name: "Creative Pack",
        price: "From $180",
        timeline: "3–5 days",
        includes: [
          "6 social / ad creatives",
          "2 revision rounds",
          "Export-ready files",
        ],
      },
      {
        name: "Campaign Visuals",
        price: "From $420",
        timeline: "1–2 weeks",
        includes: [
          "Key visual + 10 adaptations",
          "Print + digital sizes",
          "Source files handover",
        ],
      },
      {
        name: "Listing & Packaging",
        price: "From $650",
        timeline: "2–3 weeks",
        includes: [
          "Amazon / marketplace image set",
          "Packaging concept",
          "Mockups + print-ready art",
        ],
      },
    ],
    demoProjects: [
      {
        title: "Custom Banners",
        client: "Retail / promo",
        result: "Multi-size banner system for campaigns",
      },
      {
        title: "Course Image Design",
        client: "Education offers",
        result: "Course covers and promo thumbnails",
      },
      {
        title: "Neither Clean NOR Green",
        client: "Publication",
        result: "Editorial report layouts and visual system",
      },
    ],
  },
  {
    slug: "video-production",
    number: "03",
    title: "Video Production & Editing",
    tagline: "Edits with rhythm for ads, reels, and product stories",
    summary:
      "Promotional videos, reels, shorts, UGC ads, motion graphics, product videos, and AI video content.",
    description:
      "I cut and craft video that holds attention — promotional films, reels, shorts, UGC-style ads, motion graphics, and product videos ready for paid and organic channels.",
    deliverables: [
      "Promotional & brand videos",
      "Reels, Shorts & TikTok edits",
      "UGC-style ad cuts",
      "Motion graphics & titles",
      "Product demo videos",
      "AI-assisted video content",
    ],
    tools: ["Premiere Pro", "After Effects", "DaVinci Resolve", "CapCut"],
    packages: [
      {
        name: "Reel Bundle",
        price: "From $120",
        timeline: "2–4 days",
        includes: [
          "3 short reels (up to 30s)",
          "Captions + music sync",
          "2 revision rounds",
        ],
      },
      {
        name: "Promo Edit",
        price: "From $350",
        timeline: "5–7 days",
        includes: [
          "1 promo video (up to 60s)",
          "Motion titles",
          "Color + audio polish",
          "Vertical + landscape export",
        ],
      },
      {
        name: "Content Sprint",
        price: "From $650",
        timeline: "1–2 weeks",
        includes: [
          "8 short-form edits",
          "Brand motion pack",
          "Thumbnail stills",
          "Priority revisions",
        ],
      },
    ],
    demoProjects: [
      {
        title: "Product promo cuts",
        client: "E-commerce",
        result: "Short ads for Meta and TikTok testing",
      },
      {
        title: "UGC-style offer reels",
        client: "DTC brand",
        result: "Native-feeling creative for paid social",
      },
      {
        title: "Motion title packs",
        client: "Campaigns",
        result: "Reusable lower-thirds and openers",
      },
    ],
  },
  {
    slug: "ui-ux-design",
    number: "04",
    title: "UI/UX Design",
    tagline: "Interfaces that feel clear on web, mobile, and SaaS",
    summary:
      "Website design, landing pages, mobile app UI, wireframes, prototypes, design systems, and SaaS products.",
    description:
      "I design product and marketing interfaces — websites, landing pages, mobile UI, wireframes, prototypes, and design systems for SaaS and digital products.",
    deliverables: [
      "Website & landing page UI",
      "Mobile app screens",
      "Wireframes & user flows",
      "Clickable prototypes",
      "Design systems & components",
      "SaaS product UI kits",
    ],
    tools: ["Figma", "Adobe XD", "Illustrator", "Photoshop"],
    packages: [
      {
        name: "Landing Page UI",
        price: "From $320",
        timeline: "5–8 days",
        includes: [
          "1 landing page (desktop + mobile)",
          "2 revision rounds",
          "Export-ready assets",
        ],
      },
      {
        name: "Product UI Sprint",
        price: "From $780",
        timeline: "2–3 weeks",
        includes: [
          "Up to 8 key screens",
          "Wireframes + hi-fi UI",
          "Prototype link",
        ],
      },
      {
        name: "SaaS System Starter",
        price: "From $1,400",
        timeline: "3–5 weeks",
        includes: [
          "Core design system",
          "Dashboard / product flows",
          "Component library handoff",
        ],
      },
    ],
    demoProjects: [
      {
        title: "Landing page concepts",
        client: "SaaS / services",
        result: "Conversion-focused marketing UI",
      },
      {
        title: "Mobile app UI kits",
        client: "Product teams",
        result: "Screen sets ready for build handoff",
      },
      {
        title: "Design system foundations",
        client: "Startups",
        result: "Tokens, type, and reusable components",
      },
    ],
  },
  {
    slug: "branding",
    number: "05",
    title: "Branding & Brand Identity",
    tagline: "Identity systems that stay consistent everywhere",
    summary:
      "Logo design, brand guidelines, typography, color systems, packaging, and complete brand identity.",
    description:
      "I build brand identities that scale — logos, guidelines, type and color systems, packaging, and the full visual language your company can use across every channel.",
    deliverables: [
      "Logo design & mark suite",
      "Brand guidelines / identity manuals",
      "Typography & color systems",
      "Packaging & label identity",
      "Business stationery sets",
      "Complete brand identity kits",
    ],
    tools: ["Adobe Illustrator", "Photoshop", "InDesign", "Figma"],
    packages: [
      {
        name: "Logo Essentials",
        price: "From $220",
        timeline: "5–7 days",
        includes: [
          "2 logo directions",
          "Final mark + variations",
          "Basic color & type notes",
        ],
      },
      {
        name: "Identity Kit",
        price: "From $520",
        timeline: "1–2 weeks",
        includes: [
          "Full logo suite",
          "Color + type system",
          "Business card + social avatar",
          "Mini brand guide",
        ],
      },
      {
        name: "Complete Brand System",
        price: "From $1,100",
        timeline: "3–4 weeks",
        includes: [
          "Full identity + guidelines",
          "Packaging direction",
          "Template starters",
          "Source files handover",
        ],
      },
    ],
    demoProjects: [
      {
        title: "Brand Guidelines",
        client: "HouseLift Painting",
        result: "Identity manual with logo, color, and type rules",
      },
      {
        title: "Minimalist Logo Design",
        client: "South Nature",
        result: "Nature-led mark with clean lockups",
      },
      {
        title: "MINI Churros Product Design",
        client: "Snack brand",
        result: "Product visuals with packaging appeal",
      },
    ],
  },
];

export function getServiceBySlug(slug: string) {
  return services.find((service) => service.slug === slug);
}
