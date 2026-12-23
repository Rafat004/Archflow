import { clerkMiddleware } from "@clerk/nextjs/server";

import { signInUrl, signUpUrl } from "@/lib/auth-paths";

export default clerkMiddleware(
  async (auth, request) => {
    const { pathname } = request.nextUrl;
    const isPublicAuthRoute = [signInUrl, signUpUrl].some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    );

    if (isPublicAuthRoute) return;

    // These handlers check the Clerk session and return their own JSON 401.
    if (
      pathname === "/api/liveblocks-auth" ||
      pathname === "/api/ai/chat" ||
      pathname === "/api/ai/design" ||
      pathname === "/api/ai/design/token" ||
      pathname === "/api/ai/spec" ||
      pathname === "/api/ai/spec/token" ||
      pathname === "/api/projects" ||
      /^\/api\/projects\/[^/]+(?:\/(?:collaborators|canvas|specs(?:\/[^/]+(?:\/download)?)?))?$/.test(pathname)
    ) return;

    // The home route is a redirect, so it doesn't need a return URL.
    await auth.protect({
      unauthenticatedUrl:
        pathname === "/" ? new URL(signInUrl, request.url).href : undefined,
    });
  },
  { signInUrl, signUpUrl },
);

export const config = {
  matcher: "/((?!_next/|favicon\\.ico$).*)",
};
