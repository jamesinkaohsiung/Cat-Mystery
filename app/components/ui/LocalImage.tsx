import NextImage, { type ImageProps } from "next/image";

/**
 * Public artwork is already exported as size-appropriate WebP. Rendering it
 * directly avoids a redundant optimizer request and keeps Vinext/Vercel parity.
 */
export function LocalImage(props: ImageProps) {
  return <NextImage {...props} unoptimized />;
}
