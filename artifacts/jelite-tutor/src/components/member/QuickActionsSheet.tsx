import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useNavigate } from "@tanstack/react-router";
import {
  CreditCard,
  MapPin,
  MessageSquareText,
  MonitorPlay,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

type QuickAction = {
  label: string;
  icon: LucideIcon;
  to: "/exams" | "/practice" | "/chat" | "/community" | "/profile" | "/cbt-centers" | "/pricing";
};

const quickActions: QuickAction[] = [
  { label: "Take a CBT exam", icon: MonitorPlay, to: "/exams" },
  { label: "Build custom practice", icon: SlidersHorizontal, to: "/practice" },
  { label: "Ask the AI tutor", icon: Sparkles, to: "/chat" },
  { label: "Start a discussion", icon: MessageSquareText, to: "/community" },
  { label: "Update my profile", icon: UserRound, to: "/profile" },
  { label: "Find a CBT centre", icon: MapPin, to: "/cbt-centers" },
  { label: "View premium plans", icon: CreditCard, to: "/pricing" },
];

type QuickActionsSheetProps = {
  open: boolean;
  onClose: () => void;
};

/** Bottom sheet of common member actions, opened from the "+" button in the header. */
export function QuickActionsSheet({ open, onClose }: QuickActionsSheetProps) {
  const navigate = useNavigate();

  const go = (to: QuickAction["to"]) => {
    onClose();
    navigate({ to });
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-foreground/40 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-[90] mx-auto flex w-full max-w-lg flex-col rounded-t-3xl border-t border-border bg-background px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 shadow-2xl outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom"
        >
          <DialogPrimitive.Title className="sr-only">Quick actions</DialogPrimitive.Title>
          <div aria-hidden="true" className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-border" />
          <ul className="flex flex-col">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <li key={action.to}>
                  <button
                    type="button"
                    onClick={() => go(action.to)}
                    className="flex w-full items-center gap-3 rounded-2xl px-3 py-3.5 text-left text-[15px] font-medium text-foreground transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
                  >
                    <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    {action.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
