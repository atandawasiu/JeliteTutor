import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { isNavItemActive, primaryNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

const itemClass =
  "relative flex items-center rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function DesktopNav({ className }: { className?: string }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [openId, setOpenId] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  // Set when a menu was opened by click/Enter so hovering alone does not close it on the next click.
  const pinnedId = useRef<string | null>(null);

  const closeMenu = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    pinnedId.current = null;
    setOpenId(null);
  }, []);

  const openMenu = useCallback((id: string) => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpenId(id);
  }, []);

  const toggleMenu = (id: string) => {
    if (openId === id && pinnedId.current === id) {
      closeMenu();
      return;
    }
    pinnedId.current = id;
    openMenu(id);
  };

  const scheduleClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenId(null), 140);
  }, []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!openId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const id = openId;
      closeMenu();
      triggerRefs.current[id]?.focus();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) closeMenu();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [openId, closeMenu]);

  const openFromKeyboard = (id: string) => {
    pinnedId.current = id;
    openMenu(id);
    window.requestAnimationFrame(() => {
      panelRefs.current[id]?.querySelector<HTMLElement>("a")?.focus();
    });
  };

  return (
    <nav ref={navRef} aria-label="Primary" className={className}>
      <ul className="flex items-center gap-0.5">
        {primaryNav.map((item) => {
          const active = isNavItemActive(pathname, item);
          const activeClass = active
            ? "bg-secondary text-primary"
            : "text-foreground/80 hover:bg-secondary/70 hover:text-foreground";

          if (!item.links) {
            return (
              <li key={item.id}>
                <Link
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(itemClass, activeClass)}
                >
                  {item.label}
                </Link>
              </li>
            );
          }

          const isOpen = openId === item.id;
          const isCompact = item.links.length <= 3;
          const panelWidth = isCompact ? "w-[24rem]" : "w-[36rem]";

          return (
            <li
              key={item.id}
              className="relative"
              onMouseEnter={() => openMenu(item.id)}
              onMouseLeave={scheduleClose}
            >
              <button
                type="button"
                ref={(node) => {
                  triggerRefs.current[item.id] = node;
                }}
                aria-expanded={isOpen}
                aria-controls={`nav-panel-${item.id}`}
                onClick={() => toggleMenu(item.id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    openFromKeyboard(item.id);
                  }
                }}
                className={cn(itemClass, "gap-1", isOpen || active ? "bg-secondary text-primary" : activeClass)}
              >
                {item.label}
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform duration-200",
                    isOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {isOpen ? (
                  <motion.div
                    key={`panel-${item.id}`}
                    ref={(node) => {
                      panelRefs.current[item.id] = node;
                    }}
                    id={`nav-panel-${item.id}`}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2"
                  >
                    <div
                      className={cn(
                        "rounded-2xl border border-border bg-popover p-3 shadow-card-hover",
                        panelWidth,
                      )}
                    >
                      {item.menuLabel ? (
                        <p className="px-3 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                          {item.menuLabel}
                        </p>
                      ) : null}
                      <ul className={cn("grid gap-1", isCompact ? "grid-cols-1" : "grid-cols-2")}>
                        {item.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              to={link.to}
                              search={link.search as never}
                              onClick={closeMenu}
                              className="group flex h-full items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
                            >
                              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                <link.icon className="size-4.5" aria-hidden="true" />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold text-foreground">
                                  {link.label}
                                </span>
                                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                  {link.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
