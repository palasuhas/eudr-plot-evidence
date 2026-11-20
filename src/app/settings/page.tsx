/**
 * PURPOSE
 *   Give Settings an address that can be opened directly or bookmarked.
 * SUMMARY
 *   Closing a direct visit returns to the lookup.
 * THE DETAIL, FOR DEVELOPERS
 *   The rail opens the same content through the intercepted route.
 */
import type { Metadata } from "next";
import { Settings } from "@/components/Settings";

export const metadata: Metadata = { title: "Settings · Deforest Lens", robots: { index: false } };

export default function SettingsPage() {
  return <Settings />;
}
