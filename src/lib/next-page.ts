/** Where to go after signing in, from "?next=…". Only ever a page of this shop. */
export function nextPage(search: string): string {
  const wanted = new URLSearchParams(search).get("next") ?? "";
  return /^\/(?![/\\])/.test(wanted) ? wanted : "/member";
}

/** The header's name cookie. It only hints that someone is signed in. */
export function maybeSignedIn(): boolean {
  return /v6_member_name=[^;]/.test(document.cookie);
}
