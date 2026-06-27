"use client";

import { SessionProvider } from "next-auth/react";

export function Providers({ children }: { children: React.ReactNode }) {
  // The app runs under basePath `/omg` (see next.config.mjs), so the NextAuth
  // API routes live at `/omg/api/auth/*`. The browser client can't read the
  // server-only NEXTAUTH_URL, so without this it would call `/api/auth/*` and 404.
  return <SessionProvider basePath="/omg/api/auth">{children}</SessionProvider>;
}
