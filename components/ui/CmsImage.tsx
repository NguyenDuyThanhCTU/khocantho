import Image, { type ImageProps } from "next/image";
import { DEFAULT_IMAGE_ALT } from "@/lib/image-alt";

const optimizableOrigins = new Set(["https://dashboard.dnaagency.com.vn", "https://api.dnaagency.com.vn"]);

function canOptimize(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return optimizableOrigins.has(url.origin) && url.pathname.startsWith("/api/public/media/");
  } catch {
    return false;
  }
}

export default function CmsImage({ src, alt, ...props }: Omit<ImageProps, "src" | "alt" | "unoptimized"> & { src: string; alt?: string }) {
  return <Image {...props} src={src} alt={alt?.trim() || DEFAULT_IMAGE_ALT} unoptimized={!canOptimize(src)} />;
}
