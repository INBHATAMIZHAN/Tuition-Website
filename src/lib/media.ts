/**
 * Media URLs.
 *
 * Images and videos live on the Lovable CDN and are referenced with a
 * root-relative path (`/__l5e/assets-v1/...`). That works on Lovable hosting,
 * but breaks if the site is deployed somewhere else. `mediaUrl` turns those
 * paths into absolute, publicly reachable URLs so every photo and video shows
 * up on any platform and in any browser.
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
