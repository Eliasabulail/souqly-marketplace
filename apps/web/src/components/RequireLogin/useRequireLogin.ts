/** Derived heading for RequireLogin. Pure function (no React hooks),
 *  so RequireLogin stays a Server Component. */
export function useRequireLogin(what: string) {
  return { title: `Log in to ${what}` };
}
