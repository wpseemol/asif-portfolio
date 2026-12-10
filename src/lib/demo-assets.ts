export const stockPhotos = [
  {
    id: "team",
    label: "Team",
    src: "/demo/photo-1.jpg",
  },
  {
    id: "workspace",
    label: "Workspace",
    src: "/demo/photo-2.jpg",
  },
  {
    id: "creative",
    label: "Creative",
    src: "/demo/photo-3.jpg",
  },
] as const;

export const stockVideo = {
  src: "/demo/stock-video.mp4",
  poster: "/demo/photo-2.jpg",
  credit: "Stock demo clip (Pexels)",
};

export const stockIcons = [
  { id: "spark", label: "Spark" },
  { id: "camera", label: "Camera" },
  { id: "play", label: "Play" },
  { id: "leaf", label: "Leaf" },
  { id: "bolt", label: "Bolt" },
  { id: "mark", label: "Mark" },
] as const;

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
