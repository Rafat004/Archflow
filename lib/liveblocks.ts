import { Liveblocks } from "@liveblocks/node";

const cursorColors = [
  "#00c8d4", "#52a8ff", "#bf7af0", "#ff990a",
  "#ff6166", "#f75f8f", "#62c073", "#fbbf24",
] as const;

const globalForLiveblocks = globalThis as typeof globalThis & {
  liveblocks?: Liveblocks;
};
let liveblocks = globalForLiveblocks.liveblocks;

export function getLiveblocks() {
  if (liveblocks) return liveblocks;

  const secret = process.env.LIVEBLOCKS_SECRET_KEY;
  if (!secret) throw new Error("LIVEBLOCKS_SECRET_KEY is required for room authentication.");

  liveblocks = new Liveblocks({ secret });
  if (process.env.NODE_ENV === "development") globalForLiveblocks.liveblocks = liveblocks;
  return liveblocks;
}

export function getCursorColor(userId: string) {
  let hash = 0;
  for (let index = 0; index < userId.length; index++) {
    hash = (Math.imul(31, hash) + userId.charCodeAt(index)) >>> 0;
  }
  return cursorColors[hash % cursorColors.length];
}
