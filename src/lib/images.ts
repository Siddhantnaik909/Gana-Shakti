export function imageUrl(ref: string, _width: number = 1200): string {
  return /^\/(?:images\/brochure|uploads)\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/.test(ref) ? ref : "/images/brochure/p9-4.png";
}
export function imageSrcSet(_ref: string): undefined { return undefined; }
