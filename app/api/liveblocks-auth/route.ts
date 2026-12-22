import { auth, currentUser } from "@clerk/nextjs/server";

import { ensureDesignFeeds } from "@/lib/ai-feeds";
import { getCursorColor, getLiveblocks } from "@/lib/liveblocks";
import { getAccessibleProject, projectIdentityFromUser } from "@/lib/project-access";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const data: unknown = await request.json().catch(() => null);
  if (
    !data || typeof data !== "object" || !("room" in data) ||
    typeof data.room !== "string" || !data.room.trim() || data.room.includes("*")
  ) {
    return Response.json({ error: "A valid room ID is required." }, { status: 400 });
  }

  const user = await currentUser();
  const identity = projectIdentityFromUser(userId, user);
  const project = await getAccessibleProject(data.room, identity);
  if (!project) return Response.json({ error: "Forbidden" }, { status: 403 });

  try {
    const liveblocks = getLiveblocks();
    await liveblocks.getOrCreateRoom(project.id, { defaultAccesses: [] });
    await ensureDesignFeeds(project.id).catch(() => console.warn("Could not initialize the design feeds."));

    const session = liveblocks.prepareSession(userId, {
      userInfo: {
        name: user?.fullName || user?.username || "Archflow user",
        avatar: user?.imageUrl || undefined,
        color: getCursorColor(userId),
      },
    });
    session.allow(project.id, session.FULL_ACCESS);

    const { status, body } = await session.authorize();
    if (status < 200 || status >= 300) {
      console.error("Liveblocks declined session authorization.", { status });
      return Response.json({ error: "Could not authorize the room." }, { status: 502 });
    }

    return new Response(body, {
      status,
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": "application/json",
      },
    });
  } catch {
    console.error("Liveblocks room authentication is unavailable. Check the server configuration and service availability.");
    return Response.json({ error: "Room authentication is unavailable." }, { status: 503 });
  }
}
