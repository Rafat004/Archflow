import { LiveblocksError, type Json } from "@liveblocks/node";

import { getLiveblocks } from "@/lib/liveblocks";
import { AI_CHAT_FEED, AI_STATUS_FEED, chatMessageSchema, designResultMessageId } from "@/types/tasks";

function isStatus(error: unknown, status: number) {
  return error instanceof LiveblocksError && error.status === status;
}

async function createRoomFeed(roomId: string, feedId: string) {
  try {
    await getLiveblocks().createFeed({ roomId, feedId });
  } catch (error) {
    if (!isStatus(error, 409)) throw error;
  }
}

export async function ensureDesignFeeds(roomId: string) {
  const { data } = await getLiveblocks().getFeeds({ roomId });
  await Promise.all([AI_CHAT_FEED, AI_STATUS_FEED].filter((id) => !data.some((feed) => feed.feedId === id))
    .map((id) => createRoomFeed(roomId, id)));
}

export async function appendDesignFeedMessage(params: { roomId: string; feedId: string; id?: string; data: Json }) {
  const client = getLiveblocks();
  const { roomId, feedId, id } = params;
  const messageExists = async () => id !== undefined &&
    (await client.getFeedMessages({ roomId, feedId })).data.some((message) => message.id === id);

  try {
    await client.createFeedMessage(params);
  } catch (error) {
    // Liveblocks can return 500 for both missing feeds and duplicate message IDs.
    if (!isStatus(error, 404) && !isStatus(error, 409) && !isStatus(error, 500)) throw error;
    if (await messageExists()) return;

    const { data: feeds } = await client.getFeeds({ roomId });
    if (feeds.some((feed) => feed.feedId === feedId)) throw error;

    await createRoomFeed(roomId, feedId);
    try {
      await client.createFeedMessage(params);
    } catch (retryError) {
      if (!(await messageExists())) throw retryError;
    }
  }
}

export async function hasDesignResult(roomId: string, runId: string) {
  const { data } = await getLiveblocks().getFeedMessages({ roomId, feedId: AI_CHAT_FEED });
  return data.some((message) => message.id === designResultMessageId(runId));
}

export function publishDesignResult(roomId: string, runId: string, content: string) {
  return appendDesignFeedMessage({
    roomId,
    feedId: AI_CHAT_FEED,
    id: designResultMessageId(runId),
    data: chatMessageSchema.parse({ sender: "Archflow AI", role: "assistant", timestamp: Date.now(), content }),
  });
}
