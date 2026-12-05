/**
 * Media URLs.
 *
 * Existing images and videos use root-relative paths (`/__l5e/assets-v1/...`)
 * from the legacy asset host. Resolve those paths to absolute URLs so media
 * continues to load when the site is deployed on another platform.
 */
const PUBLIC_ASSET_ORIGIN = "https://magic-learning-world.lovable.app";

export function mediaUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:") || src.startsWith("blob:")) {
    return src;
  }
  if (src.startsWith("/__l5e/")) return `${PUBLIC_ASSET_ORIGIN}${src}`;
  return src;
}
