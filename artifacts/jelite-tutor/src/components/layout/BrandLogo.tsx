import jeliteTutorLogo from "@/assets/jelite-tutor-logo.png";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  /** Custom logo set in Site Settings. Falls back to the bundled wordmark. */
  src?: string | null;
  alt?: string;
  className?: string;
};

/**
 * The Jelite Tutor wordmark. Height is set by the caller; width follows the
 * artwork's 1600×223 ratio so the lettering never stretches.
 */
export function BrandLogo({ src, alt = "Jelite Tutor", className }: BrandLogoProps) {
  const isBundled = !src;

  return (
    <img
      src={src || jeliteTutorLogo}
      alt={alt}
      width={1600}
      height={223}
      draggable={false}
      className={cn("w-auto max-w-full select-none object-contain", isBundled && "dark:invert", className)}
    />
  );
}
