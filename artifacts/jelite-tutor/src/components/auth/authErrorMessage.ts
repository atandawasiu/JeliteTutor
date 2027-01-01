/** Turns raw Supabase/browser auth errors into copy a student can act on. */
export function authErrorMessage(error: Error): string {
  const message = error.message.toLowerCase();
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "We couldn't reach the server. Check your connection and try again.";
  }
  if (message.includes("invalid login") || message.includes("invalid credentials")) {
    return "Incorrect email or password. Please try again.";
  }
  return error.message;
}
