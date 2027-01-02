import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { MemberDrawer } from "@/components/member/MemberDrawer";
import { QuickActionsSheet } from "@/components/member/QuickActionsSheet";

type MemberMenuContextValue = {
  openMenu: () => void;
  openQuickActions: () => void;
};

const MemberMenuContext = createContext<MemberMenuContextValue | undefined>(undefined);

/** Owns the member drawer and the quick-action sheet so any page can open them. */
export function MemberMenuProvider({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);

  const openMenu = useCallback(() => setMenuOpen(true), []);
  const openQuickActions = useCallback(() => setQuickActionsOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeQuickActions = useCallback(() => setQuickActionsOpen(false), []);

  const value = useMemo(() => ({ openMenu, openQuickActions }), [openMenu, openQuickActions]);

  return (
    <MemberMenuContext.Provider value={value}>
      {children}
      <MemberDrawer open={menuOpen} onClose={closeMenu} />
      <QuickActionsSheet open={quickActionsOpen} onClose={closeQuickActions} />
    </MemberMenuContext.Provider>
  );
}

export function useMemberMenu() {
  const ctx = useContext(MemberMenuContext);
  if (!ctx) throw new Error("useMemberMenu must be used within MemberMenuProvider");
  return ctx;
}
