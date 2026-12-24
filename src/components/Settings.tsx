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
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { MoveLink } from "./MoveLink";
import { orUnreachable, signedInUser } from "@/lib/auth";
import { signInHref } from "@/lib/sign-in-path";
import { ACCOUNT_UNREACHABLE, MY_PLOTS, PRIVACY, READING_SETTINGS } from "@/lib/wording";
import { AccountFrame } from "./AccountFrame";
import { BookmarkIcon, DeleteIcon, DisplayIcon, LockIcon, PersonIcon, SignInIcon, SignOutIcon } from "./icons";
import { SignOutButton } from "./SignOutButton";
import { ChangePassword } from "./ChangePassword";
import { ThemeChoices } from "./ThemeToggle";
import { Loading } from "./Loading";
import { ACTION, ROW, ROW_ICON, ROW_LINK, ROW_LINK_DELETE, ROW_NAME } from "./settings-looks";

const DETAIL = "mt-0.5 text-12 text-muted";

export function Settings({ intercepted = false }: { intercepted?: boolean }) {
  return <AccountFrame title="Settings" intercepted={intercepted} compact>
    <Suspense fallback={<Loading>{READING_SETTINGS}</Loading>}>
      <SettingsContent />
    </Suspense>
  </AccountFrame>;
}

/* One flat list, a hairline between rows, no group headings: each row says its setting once, at one
 * size, with one grey line where it adds something the row does not say (owner, 2026-12-13, from
 * two mockups). */
async function SettingsContent() {
  const user = await orUnreachable(signedInUser(await headers()), "settings");
  const account = user && user !== "unreachable" ? user : null;
  return <div data-settings className="@container/settings flex flex-col divide-y divide-line *:py-4">
    {user === "unreachable" ? <p role="status" className="text-13">{ACCOUNT_UNREACHABLE}</p> :
      <div className={ROW}>
        <div className={ROW_NAME}>
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-raised font-semibold text-body">
            {account ? account.email.slice(0, 1).toUpperCase() : <PersonIcon />}
          </span>
          <div className="min-w-0">
            <p className="font-medium text-ink wrap-anywhere">{account?.email ?? "Guest"}</p>
            {!account && <p className={DETAIL}>Sign in to save plots and their results.</p>}
          </div>
        </div>
        {account ? <SignOutButton className={ACTION} icon={<SignOutIcon />} /> : <Link href={signInHref("/settings")} className={ACTION}><SignInIcon />Sign in</Link>}
      </div>}
    {/* One line at any width: the switch is three small knobs, with room beside its label. */}
    <div className="flex items-center justify-between gap-5 text-13">
      <div className={ROW_NAME}>
        <span className={ROW_ICON}><DisplayIcon /></span>
        <div><p>Display mode</p><p className={DETAIL}>Light, dark or as your device.</p></div>
      </div>
      <ThemeChoices />
    </div>
    {/* Palette selection is temporarily hidden; stored appearance still restores normally. */}
    {account && <ChangePassword />}
    {account && <div className={ROW_NAME}>
      <span className={ROW_ICON}><BookmarkIcon /></span>
      <div>
        <MoveLink href="/plots" className={ROW_LINK}>{MY_PLOTS}</MoveLink>
        <p className={DETAIL}>Your saved plots and their results.</p>
      </div>
    </div>}
    <div className={ROW_NAME}>
      <span className={ROW_ICON}><LockIcon /></span>
      <div>
        <MoveLink href="/privacy" className={ROW_LINK}>{PRIVACY}</MoveLink>
        <p className={DETAIL}>What Deforest Lens keeps about you, and for how long.</p>
      </div>
    </div>
    {account && <div className={ROW_NAME}>
      <span className={ROW_ICON}><DeleteIcon /></span>
      <div>
        <MoveLink href="/account" className={ROW_LINK_DELETE}>Delete account</MoveLink>
        <p className={DETAIL}>Erases your saved plots, files and results.</p>
      </div>
    </div>}
  </div>;
}
