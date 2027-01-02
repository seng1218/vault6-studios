import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";

export type Result = { success: boolean; error?: string };

/** Checks the shop is logged in, then does the work. Anything unexpected is logged and told in one plain line. */
export async function asShop<T extends Result>(work: () => Promise<T>): Promise<T | Result> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    return await work();
  } catch (error) {
    console.error("Members:", error);
    return { success: false, error: "That could not be saved. Please try again." };
  }
}
