import Image, { type ImageProps } from "next/image";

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

export default function CmsImage({ src, alt, ...props }: Omit<ImageProps, "src" | "unoptimized"> & { src: string }) {
  return <Image {...props} src={src} alt={alt} unoptimized={!canOptimize(src)} />;
}
