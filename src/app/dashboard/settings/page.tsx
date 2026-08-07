import { redirect } from "next/navigation";

/** Settings moved into Profile — keep old URL working. */
export default function SettingsRedirectPage() {
  redirect("/dashboard/profile");
}
