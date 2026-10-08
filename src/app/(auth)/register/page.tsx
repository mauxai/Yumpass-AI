import { AuthShell } from "@/components/AuthShell";
import { getSettingsMap } from "@/lib/settings";
import { getDailyCreditConfig } from "@/lib/daily-credits";
import { RegisterForm } from "./RegisterForm";

export default async function RegisterPage() {
  const s = await getSettingsMap();
  const { amount: freeCredits } = await getDailyCreditConfig();

  const googleEnabled = s["oauth.google.enabled"] === "true"
    && Boolean(s["oauth.google.clientId"])
    && Boolean(s["oauth.google.clientSecret"]);

  return (
    <AuthShell>
      <RegisterForm freeCredits={freeCredits > 0 ? freeCredits : 10} googleEnabled={googleEnabled} />
    </AuthShell>
  );
}
