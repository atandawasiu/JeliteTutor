import { useRef } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export const PHONE_COUNTRIES = [
  { code: "NG", name: "Nigeria", dial: "+234", colors: ["#008751", "#ffffff", "#008751"], vertical: true },
  { code: "GH", name: "Ghana", dial: "+233", colors: ["#ce1126", "#fcd116", "#006b3f"], vertical: false },
  { code: "KE", name: "Kenya", dial: "+254", colors: ["#000000", "#bb0000", "#006600"], vertical: false },
  { code: "UG", name: "Uganda", dial: "+256", colors: ["#000000", "#fcdc04", "#d90000"], vertical: false },
] as const;

export type PhoneCountry = (typeof PHONE_COUNTRIES)[number];

type PhoneFieldProps = {
  id: string;
  label: string;
  country: PhoneCountry;
  onCountryChange: (country: PhoneCountry) => void;
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
  placeholder?: string;
};

function CountryFlag({ country }: { country: PhoneCountry }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10",
        country.vertical ? "flex-row" : "flex-col",
      )}
    >
      {country.colors.map((color, index) => (
        <span key={index} className="flex-1" style={{ backgroundColor: color }} />
      ))}
    </span>
  );
}

export function PhoneField({
  id,
  label,
  country,
  onCountryChange,
  value,
  onValueChange,
  error,
  placeholder = "801 234 5678",
}: PhoneFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = `${id}-error`;

  return (
    <div>
      <Label htmlFor={id} className="text-[15px] font-medium leading-none text-foreground">
        {label}
      </Label>

      <div
        onClick={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus();
        }}
        className={cn(
          "mt-2 flex h-12 items-center rounded-xl border border-input bg-background pl-1.5 pr-4 transition-colors",
          "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25",
          error && "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Country code: ${country.name} ${country.dial}. Change country`}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-secondary pl-2.5 pr-2 text-base font-medium text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <CountryFlag country={country} />
              <span>{country.dial}</span>
              <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {PHONE_COUNTRIES.map((option) => (
              <DropdownMenuItem
                key={option.code}
                onSelect={() => onCountryChange(option)}
                className="gap-2.5"
              >
                <CountryFlag country={option} />
                <span className="flex-1">{option.name}</span>
                <span className="text-muted-foreground">{option.dial}</span>
                {option.code === country.code ? (
                  <Check className="size-4 text-primary" aria-hidden="true" />
                ) : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <input
          ref={inputRef}
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onValueChange(event.target.value.replace(/[^\d\s-]/g, ""))}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-foreground outline-none placeholder:text-muted-foreground/55"
        />
      </div>

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[13px] leading-5 text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
