/**
 * PURPOSE
 *   Keep the current plot or file open underneath Settings.
 * SUMMARY
 *   Closing the dialog restores the workspace.
 * THE DETAIL, FOR DEVELOPERS
 *   A direct visit uses the sibling Settings page.
 */
import { Settings } from "@/components/Settings";
export { metadata } from "../../settings/page";

export default function SettingsOverlay() {
  return <Settings intercepted />;
}
