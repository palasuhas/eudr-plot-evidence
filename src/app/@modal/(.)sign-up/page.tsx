/**
 * PURPOSE
 *   Open sign-up over the current page.
 * SUMMARY
 *   Dismissing this route restores the page underneath it.
 * THE DETAIL, FOR DEVELOPERS
 *   The same AccountEntry handles the canonical address and this intercepted route.
 */
import { AccountEntry } from "@/components/AccountEntry";
export { metadata } from "../../sign-up/page";

export default function InterceptedSignUp({ searchParams }: PageProps<"/sign-up">) {
  return <AccountEntry mode="sign-up" searchParams={searchParams} intercepted />;
}
