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
    slug: "graphic-design",
    number: "01",
    title: "Graphic Design",
    tagline: "Visual identity that feels intentional",
    summary:
      "Brand marks, social creatives, packaging, and campaign visuals that feel intentional and on-brand for your company.",
    description:
      "From first logo sketches to full campaign systems, I design visuals that help companies look clear, consistent, and memorable across every touchpoint.",
    deliverables: [
      "Logo & brand mark concepts",
      "Social media creatives & templates",
      "Poster, flyer & print layouts",
      "Packaging & label design",
      "Presentation & pitch decks",
      "Brand guideline sheets",
    ],
    tools: ["Adobe Illustrator", "Photoshop", "Figma", "InDesign"],
    packages: [
      {
        name: "Starter Kit",
        price: "From $180",
        timeline: "3–5 days",
        includes: [
          "1 logo concept + 2 revisions",
          "3 social post templates",
          "Color & type basics",
        ],
      },
      {
        name: "Brand Essentials",
        price: "From $420",
        timeline: "1–2 weeks",
        includes: [
          "Full logo suite",
          "12 social creatives",
          "Business card + letterhead",
          "Mini brand guide",
        ],
      },
      {
        name: "Campaign Pack",
        price: "From $780",
        timeline: "2–3 weeks",
        includes: [
          "Campaign key visual",
          "Print + digital set",
          "Ad variations",
          "Source files handover",
        ],
      },
    ],
    demoProjects: [
      {
        title: "Nova Café rebrand",
        client: "Local café chain",
        result: "New mark + menu system used across 4 outlets",
      },
      {
        title: "Pulse Fitness launch kit",
        client: "Gym startup",
        result: "Social templates that doubled post consistency",
      },
      {
        title: "Aria Skincare packaging",
        client: "DTC beauty brand",
        result: "Shelf-ready label set for 6 SKUs",
      },
    ],
  },
  {
    slug: "video-editing",
    number: "02",
    title: "Video Editing",
    tagline: "Edits with rhythm and clarity",
    summary:
      "Clean cuts, motion, captions, and pacing for ads, reels, product stories, and company updates that hold attention.",
    description:
      "I turn raw footage into polished stories — short-form reels, product ads, and company videos with pacing, captions, and motion that keep people watching.",
    deliverables: [
      "Reels & short-form edits",
      "Product & promo ads",
      "YouTube / long-form cuts",
      "Captions & subtitle styling",
      "Motion titles & lower thirds",
      "Color grade & sound polish",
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
        title: "GreenLeaf product ads",
        client: "Organic grocery",
        result: "6 ads for Meta — 2.4x higher view-through",
      },
      {
        title: "Founder story reel set",
        client: "SaaS startup",
        result: "Weekly reel system for 1 month",
      },
      {
        title: "Event highlight film",
        client: "City summit",
        result: "90s highlight used in sponsor follow-ups",
      },
    ],
  },
  {
    slug: "content-creator",
    number: "03",
    title: "Content Creator",
    tagline: "Content ready for your company",
    summary:
      "End-to-end content for your company — concepts, visuals, and formats ready to publish across your channels.",
    description:
      "I plan and produce content that fits your brand voice — from monthly calendars to ready-to-post creatives and short videos for your company channels.",
    deliverables: [
      "Content calendar planning",
      "Post copy + creative pairing",
      "Carousel & story sets",
      "Short video concepts",
      "Brand tone alignment",
      "Monthly content batches",
    ],
    tools: ["Canva Pro", "Notion", "Meta Suite", "Adobe suite"],
    packages: [
      {
        name: "Monthly Starter",
        price: "From $280 / mo",
        timeline: "Ongoing",
        includes: [
          "8 posts / month",
          "Basic captions",
          "1 revision pass",
        ],
      },
      {
        name: "Growth Plan",
        price: "From $520 / mo",
        timeline: "Ongoing",
        includes: [
          "16 posts + 4 reels",
          "Calendar + hashtags",
          "Performance notes",
        ],
      },
      {
        name: "Brand Studio",
        price: "From $980 / mo",
        timeline: "Ongoing",
        includes: [
          "Full channel pack",
          "Stories + carousels",
          "Priority turnaround",
          "Monthly strategy call",
        ],
      },
    ],
    demoProjects: [
      {
        title: "Harbor Dental content month",
        client: "Clinic group",
        result: "30 days of posts — steadier enquiry messages",
      },
      {
        title: "Craft & Co. launch week",
        client: "Home goods brand",
        result: "Launch kit across IG, FB & stories",
      },
      {
        title: "EduSpark tutor series",
        client: "EdTech",
        result: "Tip carousel series with reusable templates",
      },
    ],
  },
];

export function getServiceBySlug(slug: string) {
  return services.find((service) => service.slug === slug);
}
