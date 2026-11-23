/**
 * PURPOSE
 *   Change the display and manage a Deforest Lens account without losing the current page.
 * SUMMARY
 *   - Anyone can set the theme on this device.
 *   - Signed-in visitors can manage saved plots, sign out or open the account deletion flow.
 * THE DETAIL, FOR DEVELOPERS
 *   Both Settings routes read the session on the server. The modal slot sits outside the
 *   page's account provider, so its default value cannot tell us who is signed in.
 */
import { Suspense, type ReactNode } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { MoveLink } from "./MoveLink";
import { orUnreachable, signedInUser } from "@/lib/auth";
import { signInHref } from "@/lib/sign-in-path";
import { ACCOUNT_UNREACHABLE, MY_PLOTS, PRIVACY, READING_SETTINGS } from "@/lib/wording";
import { AccountFrame } from "./AccountFrame";
import { UsersIcon } from "./icons";
import { SignOutButton } from "./SignOutButton";
import { ChangePassword } from "./ChangePassword";
import { ThemeChoices } from "./ThemeToggle";
import { GREY_SM } from "./ui";
import { Loading } from "./Loading";
import styles from "./Settings.module.css";

const ROW = styles.row;
const ACTION = `${GREY_SM} ${styles.action}`;
const DETAIL = "mt-0.5 text-12 text-muted";

function Section({ title, children, intercepted }: { title: string; children: ReactNode; intercepted: boolean }) {
  const Heading = intercepted ? "h3" : "h2";
  return <section className="flex flex-col gap-3 border-b border-line py-4 last:border-b-0">
    <Heading className="text-13 font-semibold text-ink">{title}</Heading>
    {children}
  </section>;
}

export function Settings({ intercepted = false }: { intercepted?: boolean }) {
  return <AccountFrame title="Settings" intercepted={intercepted} compact>
    <Suspense fallback={<Loading>{READING_SETTINGS}</Loading>}>
      <SettingsContent intercepted={intercepted} />
    </Suspense>
  </AccountFrame>;
}

async function SettingsContent({ intercepted }: { intercepted: boolean }) {
  const user = await orUnreachable(signedInUser(await headers()), "settings");
  const account = user && user !== "unreachable" ? user : null;
  return <div data-settings className={styles.settings}>
    <Section title="Profile" intercepted={intercepted}>
      {user === "unreachable" ? <p role="status" className="text-13">{ACCOUNT_UNREACHABLE}</p> :
        <div className={ROW}>
          <div className={`flex min-w-0 flex-1 items-center gap-3 ${account ? "col-span-full" : ""}`}>
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-raised font-semibold text-body">
              {account ? account.email.slice(0, 1).toUpperCase() : <UsersIcon />}
            </span>
            <div className="min-w-0">
              <p className="font-medium text-ink wrap-anywhere">{account?.email ?? "Guest"}</p>
              <p className={DETAIL}>{account ? "Signed in" : "Sign in to save plots and their results."}</p>
            </div>
          </div>
          {!account && <Link href={signInHref("/settings")} className={ACTION}>Sign in</Link>}
        </div>}
    </Section>
    <Section title="Appearance" intercepted={intercepted}>
      <div className={ROW}>
        <div><p>Display mode</p><p className={DETAIL}>System follows your device.</p></div>
        <ThemeChoices />
      </div>
      {/* Palette selection is temporarily hidden; stored appearance still restores normally. */}
    </Section>
    <Section title="Your data" intercepted={intercepted}>
      {account && <div className={ROW}><p>Saved plots and results</p><MoveLink href="/plots" className={ACTION}>{MY_PLOTS}</MoveLink></div>}
      <div className={ROW}><p>What Deforest Lens keeps</p><MoveLink href="/privacy" className={ACTION}>{PRIVACY}</MoveLink></div>
    </Section>
    {account && <Section title="Account" intercepted={intercepted}>
      <ChangePassword />
      <div className={ROW}><p>End this session</p><SignOutButton className={ACTION} /></div>
    </Section>}
    {account && <Section title="Delete account" intercepted={intercepted}>
      <div className={ROW}>
        <p className={DETAIL}>Erases your saved plots, files and results.</p>
        <MoveLink href="/account" className={`${ACTION} ${styles.danger}`}>Review deletion</MoveLink>
      </div>
    </Section>}
  </div>;
}
