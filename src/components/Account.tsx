"use client";
/**
 * PURPOSE
 *
 *   Lets any part of a page know whether the visitor is signed in, so a result can offer "Save this
 *   plot" to an account holder and "Sign in" to anyone else.
 *
 * SUMMARY
 *
 *   - AccountProvider holds the signed-in account, or null; useAccount reads it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The layout reads the session on the server (../lib/auth.ts) and hands it here. It only decides
 *   what is shown: the server checks the session again on every save, so a page that is wrong about
 *   it can save nothing.
 *
 * → ../app/layout.tsx, ./SavePlot.tsx
 */
import { createContext, useContext, type ReactNode } from "react";

export type Account = { email: string } | null;

const AccountContext = createContext<Account>(null);

export function AccountProvider({ account, children }: { account: Account; children: ReactNode }) {
  return <AccountContext value={account}>{children}</AccountContext>;
}

export const useAccount = () => useContext(AccountContext);
