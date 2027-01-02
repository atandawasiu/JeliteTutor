import { Menu, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMemberMenu } from "@/components/member/MemberMenuContext";

/** "Member Area" strip with the MENU pill that opens the member drawer. */
export function MemberAreaBar() {
  const { openMenu } = useMemberMenu();

  return (
    <div className="mb-6 flex items-center justify-between gap-3 border-b border-border pb-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Smartphone className="size-5" aria-hidden="true" />
        </span>
        <span className="font-display text-base font-bold text-foreground">Member Area</span>
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={openMenu}
        className="h-9 gap-2 rounded-full border-border px-4 text-xs font-bold uppercase tracking-wider"
      >
        <Menu className="size-4" aria-hidden="true" />
        Menu
      </Button>
    </div>
  );
}
