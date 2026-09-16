import { VideoEditorStudio } from "@/components/video-editor/VideoEditorStudio";

export const dynamic = "force-dynamic";

export default function VideoEditorPage({
  searchParams,
}: {
  searchParams: { videoUrl?: string };
}) {
  return <VideoEditorStudio initialVideoUrl={searchParams.videoUrl} />;
}
