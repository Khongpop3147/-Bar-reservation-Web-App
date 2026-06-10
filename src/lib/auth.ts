import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import LineProvider from "next-auth/providers/line";
import { compare } from "bcryptjs";
import prisma from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";

/**
 * Full auth config with Credentials and LINE providers.
 * Used by API routes, server actions, and server components.
 */
export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    LineProvider({
      clientId: process.env.LINE_CLIENT_ID,
      clientSecret: process.env.LINE_CLIENT_SECRET,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.passwordHash) return null;

        const isValid = await compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      // Handle LINE login
      if (account?.provider === "line") {
        if (!profile?.sub) return false;

        let existingUser = await prisma.user.findUnique({
          where: { lineUserId: profile.sub },
        });

        if (!existingUser) {
          const email = user.email || `${profile.sub}@line.user`;

          existingUser = await prisma.user.findUnique({
            where: { email },
          });

          if (existingUser) {
            existingUser = await prisma.user.update({
              where: { id: existingUser.id },
              data: { lineUserId: profile.sub },
            });
          } else {
            existingUser = await prisma.user.create({
              data: {
                name: user.name || "LINE User",
                email,
                lineUserId: profile.sub,
              },
            });
          }
        }

        user.id = existingUser.id;
        (user as any).role = existingUser.role;
        return true;
      }
      return true;
    },
  },
});
