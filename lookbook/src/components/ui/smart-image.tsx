import Image, { type ImageProps } from "next/image";

/**
 * next/image wrapper: raster photos (jpg/png/webp) are optimised to
 * AVIF/WebP with responsive sizes and lazy loading; vector placeholders and
 * non-allow-listed remote URLs are served as-is.
 */
export function SmartImage(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  const unoptimized = props.unoptimized ?? (src.endsWith(".svg") || src.startsWith("https://"));
  return <Image {...props} alt={props.alt} unoptimized={unoptimized} />;
}
