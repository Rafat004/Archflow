import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { signInUrl } from "@/lib/auth-paths";

async function HomeRedirect() {
  const { isAuthenticated } = await auth();
  return redirect(isAuthenticated ? "/editor" : signInUrl);
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeRedirect />
    </Suspense>
  );
}
