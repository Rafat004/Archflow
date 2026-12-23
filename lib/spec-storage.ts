import { del, put } from "@vercel/blob";

import { prisma } from "@/lib/prisma";

export const specMarkdownType = "text/markdown; charset=utf-8";

export async function saveProjectSpec(projectId: string, id: string, markdown: string) {
  const blob = await put(`specs/${projectId}/${id}.md`, markdown, {
    access: "private", contentType: specMarkdownType, addRandomSuffix: false, allowOverwrite: true,
  });
  try {
    await prisma.projectSpec.upsert({ where: { id }, create: { id, projectId, filePath: blob.url }, update: { filePath: blob.url } });
  } catch (error) {
    const existing = await prisma.projectSpec.findUnique({ where: { id }, select: { id: true } }).catch(() => undefined);
    if (existing === null) await del(blob.url).catch(() => console.error("Could not remove the untracked spec file."));
    throw error;
  }
}
