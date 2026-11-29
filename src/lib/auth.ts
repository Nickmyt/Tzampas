import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";
import { clientIp } from "@/lib/api";

export const BCRYPT_COST = 12;

// Compared against when the email is unknown, so a miss costs as long as a wrong password.
// Precomputed (cost 12) to keep cold starts fast; it matches no real password.
const DUMMY_HASH = "$2b$12$YKbwBvIqf9dNC4e9X2tFpuch2LTD0fFX1zkuUCH0Al5EuBs27zsjK";

const WINDOW_SEC = 15 * 60;

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials, request) => {
        const email = (credentials?.email as string | undefined)?.trim().toLowerCase();
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const [ipOk, emailOk] = await Promise.all([
          rateLimit(`login:ip:${clientIp(request)}`, 10, WINDOW_SEC),
          rateLimit(`login:email:${email}`, 5, WINDOW_SEC),
        ]);
        if (!ipOk || !emailOk) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !valid) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) token.id = user.id;
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
});

// Pages: signed-in user id, or redirect to login and come back afterwards.
export async function requireUserId(callbackUrl: string) {
  const session = await auth();
  if (!session?.user?.id) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return session.user.id;
}

// API routes: signed-in user id, or null (caller returns 401).
export async function apiUserId() {
  return (await auth())?.user?.id ?? null;
}
