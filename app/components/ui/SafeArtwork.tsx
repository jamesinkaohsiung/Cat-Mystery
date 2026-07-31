"use client";
import { LocalImage as Image } from "./LocalImage";
import { useState } from "react";

export function SafeArtwork({ className = "", fill = false, priority = false, sizes }: { className?: string; fill?: boolean; priority?: boolean; sizes?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={`art-fallback ${className}`} role="img" aria-label="The Pawprint Parlor detective cats"><span>🐱</span><span>😺</span><span>🐈‍⬛</span><b>Our detectives are preparing their portrait.</b></div>;
  if (fill) return <Image className={className} src="/cat-detectives.png" fill sizes={sizes} priority={priority} alt="The original Pawprint Parlor detective cats" onError={() => setFailed(true)} />;
  return <Image className={className} src="/cat-detectives.png" width={1536} height={1024} sizes={sizes} priority={priority} alt="The original Pawprint Parlor detective cats" onError={() => setFailed(true)} />;
}
