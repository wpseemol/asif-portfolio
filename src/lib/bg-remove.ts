/** Very basic edge flood-fill background removal for demo use. */
export function removeBackgroundBasic(
  source: HTMLImageElement,
  tolerance = 48,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = source.naturalWidth;
  canvas.height = source.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width, height } = image;
  const visited = new Uint8Array(width * height);
  const queue: number[] = [];

  const idx = (x: number, y: number) => (y * width + x) * 4;
  const key = (x: number, y: number) => y * width + x;

  const pushEdge = (x: number, y: number) => {
    const k = key(x, y);
    if (visited[k]) return;
    visited[k] = 1;
    queue.push(x, y);
  };

  for (let x = 0; x < width; x++) {
    pushEdge(x, 0);
    pushEdge(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    pushEdge(0, y);
    pushEdge(width - 1, y);
  }

  // Sample average edge color from first seeds
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;
  for (let i = 0; i < Math.min(queue.length, 200); i += 2) {
    const p = idx(queue[i], queue[i + 1]);
    sr += data[p];
    sg += data[p + 1];
    sb += data[p + 2];
    count += 1;
  }
  sr /= count || 1;
  sg /= count || 1;
  sb /= count || 1;

  const near = (p: number) => {
    const dr = data[p] - sr;
    const dg = data[p + 1] - sg;
    const db = data[p + 2] - sb;
    return Math.sqrt(dr * dr + dg * dg + db * db) <= tolerance;
  };

  // Reset visited for flood from edges only where near bg
  visited.fill(0);
  queue.length = 0;
  const trySeed = (x: number, y: number) => {
    const p = idx(x, y);
    if (!near(p)) return;
    const k = key(x, y);
    if (visited[k]) return;
    visited[k] = 1;
    queue.push(x, y);
  };
  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  let cleared = 0;
  const total = width * height;
  while (queue.length) {
    const y = queue.pop()!;
    const x = queue.pop()!;
    const p = idx(x, y);
    data[p + 3] = 0;
    cleared += 1;
    // Abort if flood would erase most of the image (not a clear subject/BG split)
    if (cleared > total * 0.78) {
      ctx.drawImage(source, 0, 0);
      return canvas;
    }
    const neighbors = [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ];
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const k = key(nx, ny);
      if (visited[k]) continue;
      const np = idx(nx, ny);
      if (!near(np)) continue;
      visited[k] = 1;
      queue.push(nx, ny);
    }
  }

  // Too little removed → leave original (edge noise only)
  if (cleared < total * 0.002) {
    ctx.drawImage(source, 0, 0);
    return canvas;
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
}
