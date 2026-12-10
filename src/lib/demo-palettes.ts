export type ColorPalette = {
  id: string;
  name: string;
  swatches: string[];
  /** Canvas pixel filter */
  apply: (r: number, g: number, b: number) => [number, number, number];
};

export const photoPalettes: ColorPalette[] = [
  {
    id: "original",
    name: "Original",
    swatches: ["#e8e4dc", "#a8a49a", "#5a6470", "#1e2733", "#3d6b58"],
    apply: (r, g, b) => [r, g, b],
  },
  {
    id: "cinematic",
    name: "Cinematic",
    swatches: ["#1a3a4a", "#2d6a7a", "#c4783a", "#e8c49a", "#0d1a22"],
    apply: (r, g, b) => {
      // Teal shadows / warm highlights
      const l = (r + g + b) / 3;
      const nr = r * 0.92 + 18;
      const ng = g * 0.95 + (l > 140 ? 8 : 12);
      const nb = b * 1.08 + (l < 120 ? 22 : 0);
      return [
        Math.min(255, nr),
        Math.min(255, ng),
        Math.min(255, nb),
      ];
    },
  },
  {
    id: "cool-blue",
    name: "Cool Blue",
    swatches: ["#0b1c2c", "#1e4d7b", "#4a8ec4", "#a8d4f0", "#e8f4fc"],
    apply: (r, g, b) => [
      Math.min(255, r * 0.75 + 10),
      Math.min(255, g * 0.9 + 20),
      Math.min(255, b * 1.15 + 35),
    ],
  },
  {
    id: "vintage",
    name: "Vintage",
    swatches: ["#2c2118", "#6b4c32", "#c4a574", "#e8d5b5", "#8a6a45"],
    apply: (r, g, b) => {
      const tr = r * 0.393 + g * 0.769 + b * 0.189;
      const tg = r * 0.349 + g * 0.686 + b * 0.168;
      const tb = r * 0.272 + g * 0.534 + b * 0.131;
      return [
        Math.min(255, tr * 0.95 + 20),
        Math.min(255, tg * 0.9 + 10),
        Math.min(255, tb * 0.75),
      ];
    },
  },
  {
    id: "mono-pop",
    name: "Mono Pop",
    swatches: ["#0a0a0a", "#333333", "#888888", "#dddddd", "#3d6b58"],
    apply: (r, g, b) => {
      const gray = r * 0.299 + g * 0.587 + b * 0.114;
      // Slight contrast + sage lift in midtones
      const c = gray < 128 ? gray * 0.85 : Math.min(255, gray * 1.12);
      const sage = gray > 90 && gray < 180 ? 12 : 0;
      return [c, Math.min(255, c + sage * 0.4), Math.min(255, c + sage * 0.2)];
    },
  },
];
