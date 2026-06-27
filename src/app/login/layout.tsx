import { Providers } from "@/components/providers";

// The login form calls next-auth's signIn()/getSession(), which read the
// client base path from the nearest SessionProvider. The root layout has no
// SessionProvider, so without this the login page would fall back to the
// default `/api/auth` (no basePath) and hit `/api/auth/error`. Wrapping the
// login route in <Providers> sets the correct `/omg/api/auth` base path.
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>;
}
