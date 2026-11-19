/**
 * PURPOSE
 *   Open sign-in over the current page.
 * SUMMARY
 *   Dismissing this route restores the page underneath it.
 * THE DETAIL, FOR DEVELOPERS
 *   The same AccountEntry handles the canonical address and this intercepted route.
 */
import { AccountEntry } from "@/components/AccountEntry";
export { metadata } from "../../sign-in/page";

export default function InterceptedSignIn({ searchParams }: PageProps<"/sign-in">) {
  return <AccountEntry mode="sign-in" searchParams={searchParams} intercepted />;
}
