import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getSettingsByCategory } from "@/lib/settings";
import { BusinessForm } from "./BusinessForm";
import { BusinessPageHeading } from "./BusinessPageHeading";

export const dynamic = "force-dynamic";

export default async function BusinessPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");

  const rows = await getSettingsByCategory("business");
  const s = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  return (
    <div className="max-w-[1100px] mx-auto p-4 sm:p-6 lg:p-10">
      <BusinessPageHeading />

      <BusinessForm
        initial={{
          freeCreditEnabled: s["business.free_credit_enabled"] !== "false",
          freeCreditAmount:  parseInt(s["business.free_credit_amount"] ?? "15", 10) || 15,
          dailyFreeCreditEnabled: s["business.daily_free_credit_enabled"] !== undefined ? s["business.daily_free_credit_enabled"] === "true" : true,
          dailyFreeCreditAmount:  parseInt(s["business.daily_free_credit_amount"] ?? "10", 10) || 10,
          dailyChatTokensFree:    parseInt(s["business.daily_chat_token_limit_free"] ?? "15000", 10) || 15000,
          dailyChatTokensPaid:    parseInt(s["business.daily_chat_token_limit_paid"] ?? "100000", 10) || 100000,
        }}
      />
    </div>
  );
}
