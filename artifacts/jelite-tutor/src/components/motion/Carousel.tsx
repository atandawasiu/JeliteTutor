import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Children,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type EmblaApi = NonNullable<ReturnType<typeof useEmblaCarousel>[1]>;

type CarouselProps = {
  /** Describes the set of slides for assistive tech, e.g. "How Jelite Tutor works". */
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  /** Width utility for each slide, e.g. "sm:flex-[0_0_50%] lg:flex-[0_0_33%]". */
  itemClassName?: string;
  controlsClassName?: string;
  /** Milliseconds between automatic advances; 0 turns autoplay off. */
  autoplayDelay?: number;
  loop?: boolean;
};

export function Carousel({
  ariaLabel,
  children,
  className,
  itemClassName,
  controlsClassName,
  autoplayDelay = 0,
  loop = true,
}: CarouselProps) {
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const plugins = useMemo(() => {
    if (autoplayDelay <= 0 || prefersReducedMotion) return [];
    return [
      Autoplay({
        delay: autoplayDelay,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
        stopOnFocusIn: true,
      }),
    ];
  }, [autoplayDelay, prefersReducedMotion]);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop, align: "start" }, plugins);
  const [snapCount, setSnapCount] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const syncState = useCallback((api: EmblaApi) => {
    setSelectedIndex(api.selectedScrollSnap());
    setSnapCount(api.scrollSnapList().length);
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    syncState(emblaApi);
    emblaApi.on("select", syncState).on("reInit", syncState);
    return () => {
      emblaApi.off("select", syncState).off("reInit", syncState);
    };
  }, [emblaApi, syncState]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollNext();
    }
  };

  const slides = Children.toArray(children);
  const showControls = snapCount > 1;

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn("relative", className)}
    >
      <div ref={emblaRef} className="overflow-hidden">
        <ul className="-ml-4 flex touch-pan-y sm:-ml-6">
          {slides.map((slide, index) => (
            <li
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}`}
              className={cn("min-w-0 flex-[0_0_100%] pl-4 sm:pl-6", itemClassName)}
            >
              {slide}
            </li>
          ))}
        </ul>
      </div>

      {showControls ? (
        <div
          className={cn(
            "mt-6 flex items-center justify-between gap-4 sm:mt-8",
            controlsClassName,
          )}
        >
          <div className="flex items-center gap-1.5" role="tablist" aria-label={`${ariaLabel} slides`}>
            {Array.from({ length: snapCount }).map((_, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={index === selectedIndex}
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => emblaApi?.scrollTo(index)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  index === selectedIndex
                    ? "w-6 bg-primary"
                    : "w-2 bg-border hover:bg-primary/40",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={scrollPrev}
              aria-label="Previous slide"
              className="rounded-full"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={scrollNext}
              aria-label="Next slide"
              className="rounded-full"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
