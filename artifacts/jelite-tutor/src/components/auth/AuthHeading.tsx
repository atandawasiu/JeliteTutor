type AuthHeadingProps = {
  title: string;
  subtitle: string;
};

export function AuthHeading({ title, subtitle }: AuthHeadingProps) {
  return (
    <div className="text-center">
      <h1 className="font-display text-2xl font-bold tracking-tight text-foreground text-balance">
        {title}
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground text-balance">
        {subtitle}
      </p>
    </div>
  );
}
