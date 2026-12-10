export type WorkItem = {
  slug: string;
  title: string;
  category: "Graphic Design" | "Video Editing" | "Content";
  client: string;
  year: string;
  summary: string;
};

export const workItems: WorkItem[] = [
  {
    slug: "nova-cafe-rebrand",
    title: "Nova Café rebrand",
    category: "Graphic Design",
    client: "Nova Café",
    year: "2025",
    summary: "Logo, menu system, and storefront visuals for a growing café brand.",
  },
  {
    slug: "greenleaf-ads",
    title: "GreenLeaf product ads",
    category: "Video Editing",
    client: "GreenLeaf",
    year: "2025",
    summary: "Short-form product ads with captions and motion for paid social.",
  },
  {
    slug: "harbor-dental-month",
    title: "Harbor Dental content month",
    category: "Content",
    client: "Harbor Dental",
    year: "2025",
    summary: "A full month of posts, carousels, and story frames for the clinic.",
  },
  {
    slug: "pulse-fitness-kit",
    title: "Pulse Fitness launch kit",
    category: "Graphic Design",
    client: "Pulse Fitness",
    year: "2024",
    summary: "Social templates and launch creatives for a new gym location.",
  },
  {
    slug: "city-summit-film",
    title: "City Summit highlight",
    category: "Video Editing",
    client: "City Summit",
    year: "2024",
    summary: "Event highlight cut with titles, pacing, and sponsor-ready export.",
  },
  {
    slug: "craft-co-launch",
    title: "Craft & Co. launch week",
    category: "Content",
    client: "Craft & Co.",
    year: "2024",
    summary: "Launch-week content pack across feed, stories, and short video.",
  },
];
