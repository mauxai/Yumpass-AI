import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getSettingsByCategory } from "@/lib/settings";
import { SettingsTabs } from "./SettingsTabs";
import { GeneralForm } from "./GeneralForm";
import { StorageForm } from "./StorageForm";
import { WebSearchForm } from "./WebSearchForm";
import { FalVideoSettingsForm } from "./FalVideoSettingsForm";
import { ShotstackSettingsForm } from "./ShotstackSettingsForm";
import { PineconeRagSettingsForm } from "./PineconeRagSettingsForm";
import { SettingsPageHeading } from "./SettingsPageHeading";

export const dynamic = "force-dynamic";

const VALID_TABS = ["general", "search", "video", "shotstack", "rag", "storage"] as const;
type Tab = (typeof VALID_TABS)[number];

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");

  const raw = searchParams.tab ?? "general";
  const tab: Tab = (VALID_TABS as readonly string[]).includes(raw)
    ? (raw as Tab)
    : "general";

  const [generalRows, storageRows, aiRows, videoRows, shotstackRows, ragRows] = await Promise.all([
    getSettingsByCategory("general"),
    getSettingsByCategory("storage"),
    getSettingsByCategory("ai"),
    getSettingsByCategory("video"),
    getSettingsByCategory("shotstack"),
    getSettingsByCategory("rag"),
  ]);
  const general = Object.fromEntries(generalRows.map((r) => [r.key, r.value]));
  const storage = Object.fromEntries(storageRows.map((r) => [r.key, r.value]));
  const ai = Object.fromEntries(aiRows.map((r) => [r.key, r.value]));
  const video = Object.fromEntries(videoRows.map((r) => [r.key, r.value]));
  const shotstack = Object.fromEntries(shotstackRows.map((r) => [r.key, r.value]));
  const rag = Object.fromEntries(ragRows.map((r) => [r.key, r.value]));

  return (
    <div className="max-w-[1100px] mx-auto p-4 sm:p-6 lg:p-10">
        <SettingsPageHeading />

        <SettingsTabs active={tab} />

        <div className="mt-6">
          {tab === "general" && (
            <GeneralForm
              initial={{
                country: general["general.country"] ?? "US",
                timezone: general["general.timezone"] ?? "UTC",
                currency: general["general.currency"] ?? "USD",
              }}
            />
          )}
          {tab === "search" && (
            <WebSearchForm
              initial={{
                tavilyApiKey: ai["ai.tavily_api_key"] ?? "",
                webSearchEnabled: ai["ai.web_search_enabled"] !== "false",
              }}
            />
          )}
          {tab === "video" && (
            <FalVideoSettingsForm
              initial={{
                apiKey: video["fal.apiKey"] ?? "",
                defaultModel: video["fal.defaultModel"] ?? "fal-ai/kling-video/v1.5/standard",
                defaultCreditCost: video["fal.defaultCreditCost"] ?? "5",
              }}
            />
          )}
          {tab === "shotstack" && (
            <ShotstackSettingsForm
              initial={{
                stageApiKey: shotstack["shotstack.stageApiKey"] ?? shotstack["shotstack.apiKey"] ?? "",
                prodApiKey: shotstack["shotstack.prodApiKey"] ?? "",
                environment: shotstack["shotstack.environment"] ?? "stage",
                defaultCreditCost: shotstack["shotstack.defaultCreditCost"] ?? "3",
                enabled: shotstack["shotstack.enabled"] !== "false",
              }}
            />
          )}
          {tab === "rag" && (
            <PineconeRagSettingsForm
              initial={{
                pineconeApiKey: rag["pinecone_api_key"] ?? "",
                pineconeIndex: rag["pinecone_index"] ?? "assam-ai-knowledge",
                openaiApiKey: rag["openai_api_key"] ?? "",
              }}
            />
          )}
          {tab === "storage" && (
            <StorageForm
              initial={{
                driver: (storage["storage.driver"] === "s3" ? "s3" : "local") as
                  | "local"
                  | "s3",
                s3Bucket: storage["storage.s3Bucket"] ?? "",
                s3Region: storage["storage.s3Region"] ?? "us-east-1",
                s3AccessKey: storage["storage.s3AccessKey"] ?? "",
                s3SecretKey: storage["storage.s3SecretKey"] ?? "",
                s3Endpoint: storage["storage.s3Endpoint"] ?? "",
                s3PublicUrl: storage["storage.s3PublicUrl"] ?? "",
              }}
            />
          )}
        </div>
    </div>
  );
}
