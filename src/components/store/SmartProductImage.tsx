import { useEffect, useState } from "react";
import { isLowResImageUrl } from "@/lib/image-quality";

type SmartProductImageProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  /** Default mode for high-res images ("cover" for cards, "contain" for product detail). */
  highResFit?: "cover" | "contain";
  /** Extra classes applied to the high-res image (e.g. hover scale). */
  hoverClassName?: string;
  dimmed?: boolean;
  /** Max pixel dimension when rendering low-res (<= 260px) images so they stay crisp instead of pixelated. */
  lowResMaxPx?: number;
};

/**
 * Renders product images at full cover/detail size when high-resolution,
 * and automatically switches to crisp native-density framing when the source file
 * is a low-resolution thumbnail (e.g. 200x200px imported media) to avoid pixelation.
 */
export function SmartProductImage({
  src,
  alt,
  width,
  height,
  priority = false,
  highResFit = "cover",
  hoverClassName = "",
  dimmed = false,
  lowResMaxPx = 216,
}: SmartProductImageProps) {
  const [isLowRes, setIsLowRes] = useState<boolean>(() => isLowResImageUrl(src));

  useEffect(() => {
    setIsLowRes(isLowResImageUrl(src));
  }, [src]);

  function handleLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const maxDim = Math.max(img.naturalWidth, img.naturalHeight);
      if (maxDim <= 260) {
        setIsLowRes(true);
      } else if (isLowRes) {
        setIsLowRes(false);
      }
    }
  }

  if (isLowRes) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-white p-3">
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={handleLoad}
          style={{ maxWidth: `${lowResMaxPx}px`, maxHeight: `${lowResMaxPx}px` }}
          className={`h-auto w-auto max-h-full max-w-full object-contain contrast-[1.03] saturate-[1.03] transition-transform duration-300 ${hoverClassName} ${
            dimmed ? "opacity-50" : ""
          }`}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onLoad={handleLoad}
      className={`h-full w-full transition-transform duration-300 ${
        highResFit === "cover" ? "object-cover" : "object-contain p-4 sm:p-6"
      } ${hoverClassName} ${dimmed ? "opacity-50" : ""}`}
    />
  );
}
