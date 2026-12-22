import type { LiveList, LiveObject, LsonObject } from "@liveblocks/client";

import type { DesignActivity } from "@/lib/design-activity";

// Define Liveblocks types for your application
// https://liveblocks.io/docs/api-reference/liveblocks-react#Typing-your-data
declare global {
  interface Liveblocks {
    Storage: { flow?: LiveObject<LsonObject>; designActivity?: LiveList<DesignActivity> };

    // Each user's Presence, for useMyPresence, useOthers, etc.
    Presence: {
      cursor: { x: number; y: number } | null;
      thinking: boolean;
    };

    // Custom user info set when authenticating with a secret key
    UserMeta: {
      id: string;
      info: {
        name: string;
        avatar?: string;
        color: string;
      };
    };
  }
}

export {};
