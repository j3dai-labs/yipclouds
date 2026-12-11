import aspects from "./data/logo-aspect.json";

// Optical sizing: every logo gets the same visual area inside the same box,
// so a wide wordmark and a square crest read as equally important.
export function logoSize(src: string, area = 3400, maxW = 150, maxH = 58) {
  const ar = (aspects as Record<string, number>)[src] ?? 2;
  let w = Math.sqrt(area * ar);
  let h = w / ar;
  if (w > maxW) { w = maxW; h = w / ar; }
  if (h > maxH) { h = maxH; w = h * ar; }
  return { width: Math.round(w), height: Math.round(h) };
}
