import type { ComponentProps, ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type AuthFieldProps = Omit<ComponentProps<"input">, "id" | "className"> & {
  id: string;
  label: ReactNode;
  error?: string;
  /** Rendered inside the field on the right edge (e.g. a password visibility toggle). */
  trailing?: ReactNode;
};

export function AuthField({ id, label, error, trailing, ...inputProps }: AuthFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <Label htmlFor={id} className="text-[15px] font-medium leading-none text-foreground">
        {label}
      </Label>

      <div className="relative mt-2">
        <Input
          id={id}
          {...inputProps}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "h-12 rounded-xl border-input bg-background px-4 text-base text-foreground shadow-none placeholder:text-muted-foreground/55 md:text-base",
            "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25",
            trailing && "pr-12",
            error &&
              "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
          )}
        />

        {trailing ? (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[13px] leading-5 text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
