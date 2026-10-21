import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ShellLayout } from "@/components/ShellLayout";
import {
  VideoProjectsClient,
  type UnifiedVideoProject,
} from "@/components/video-projects/VideoProjectsClient";

export const dynamic = "force-dynamic";

export default async function VideoProjectsPage({
  searchParams,
}: {
  searchParams: { q?: string; page?: string; tab?: "edits" | "generations" | "all" };
}) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect("/login");

  const q = (searchParams.q ?? "").trim();
  const tab = searchParams.tab ?? "edits";
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10));
  const pageSize = 20;
  const skip = (page - 1) * pageSize;

  let items: UnifiedVideoProject[] = [];
  let total = 0;

  if (tab === "edits") {
    const where = {
      userId,
      ...(q ? { title: { contains: q } } : {}),
    };

    const [edits, count] = await Promise.all([
      prisma.videoEdit.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.videoEdit.count({ where }),
    ]);

    total = count;
    items = edits.map((e) => ({
      id: e.id,
      type: "edit" as const,
      title: e.title || "Untitled Edit",
      status: e.status,
      aspectRatio: e.aspectRatio,
      resolution: e.resolution,
      duration: e.duration,
      videoUrl: e.videoUrl,
      thumbnailUrl: e.thumbnailUrl,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    }));
  } else if (tab === "generations") {
    const where = {
      userId,
      ...(q ? { prompt: { contains: q } } : {}),
    };

    const [gens, count] = await Promise.all([
      prisma.videoGeneration.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.videoGeneration.count({ where }),
    ]);

    total = count;
    items = gens.map((g) => ({
      id: g.id,
      type: "generation" as const,
      title: g.prompt || "AI Video",
      status: g.status,
      aspectRatio: g.aspectRatio,
      resolution: "HD",
      duration: g.duration,
      videoUrl: g.videoUrl,
      thumbnailUrl: g.thumbnailUrl,
      createdAt: g.createdAt.toISOString(),
      updatedAt: g.updatedAt.toISOString(),
      modelId: g.modelId,
      sourceImageUrl: g.sourceImageUrl,
    }));
  } else {
    // "all" - query both
    const editWhere = {
      userId,
      ...(q ? { title: { contains: q } } : {}),
    };
    const genWhere = {
      userId,
      ...(q ? { prompt: { contains: q } } : {}),
    };

    const [edits, gens, countEdits, countGens] = await Promise.all([
      prisma.videoEdit.findMany({
        where: editWhere,
        orderBy: { updatedAt: "desc" },
        take: 100,
      }),
      prisma.videoGeneration.findMany({
        where: genWhere,
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.videoEdit.count({ where: editWhere }),
      prisma.videoGeneration.count({ where: genWhere }),
    ]);

    total = countEdits + countGens;

    const mappedEdits: UnifiedVideoProject[] = edits.map((e) => ({
      id: e.id,
      type: "edit" as const,
      title: e.title || "Untitled Edit",
      status: e.status,
      aspectRatio: e.aspectRatio,
      resolution: e.resolution,
      duration: e.duration,
      videoUrl: e.videoUrl,
      thumbnailUrl: e.thumbnailUrl,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    }));

    const mappedGens: UnifiedVideoProject[] = gens.map((g) => ({
      id: g.id,
      type: "generation" as const,
      title: g.prompt || "AI Video",
      status: g.status,
      aspectRatio: g.aspectRatio,
      resolution: "HD",
      duration: g.duration,
      videoUrl: g.videoUrl,
      thumbnailUrl: g.thumbnailUrl,
      createdAt: g.createdAt.toISOString(),
      updatedAt: g.updatedAt.toISOString(),
      modelId: g.modelId,
      sourceImageUrl: g.sourceImageUrl,
    }));

    const all = [...mappedEdits, ...mappedGens].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    items = all.slice(skip, skip + pageSize);
  }

  return (
    <ShellLayout
      title="Video Projects"
      titleKey="projects.videoTitle"
      subtitle="All your video editing projects and generations."
      subtitleKey="projects.videoSubtitle"
    >
      <VideoProjectsClient
        initialProjects={items}
        total={total}
        page={page}
        pageSize={pageSize}
        currentQuery={q}
        currentTab={tab}
      />
    </ShellLayout>
  );
}
