export function AuthAlert({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-5 text-destructive"
    >
      {message}
    </p>
  );
}
