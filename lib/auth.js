import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import CredentialsProvider from "next-auth/providers/credentials";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { tooMany, visitor, forget } from "./limit";

function same(a, b) {
  const hash = value => createHash("sha256").update(String(value ?? "")).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: { username: { type: "text" }, password: { type: "password" } },
      async authorize(sent, request) {
        const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = process.env;
        // Without both settings nobody may log in. "Nothing equals nothing" must never open the door.
        if (!username || !password || !sent?.username || !sent?.password) return null;
        const who = visitor(new Headers(request?.headers ?? {}));
        if (await tooMany(`login:${who}`, 8, 15)) throw new Error("TooMany");
        const ok = [same(sent.username, username), same(sent.password, password)].every(Boolean);
        if (!ok) return null;
        await forget(`login:${who}`);
        return { id: "1", name: "Nahid Hasan", role: "admin" };
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 24 * 60 * 60 },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    session({ session, token }) {
      if (session.user) session.user.role = token.role;
      return session;
    },
  },
  pages: { signIn: "/admin", error: "/admin" },
  secret: process.env.NEXTAUTH_SECRET,
};

/**
 * Every route of the Admin panel starts here. It answers 401 without a login, and turns a problem into one short,
 * plain message. The details only go to the server log.
 */
export function admin(work) {
  return async (request, context) => {
    let token = null;
    try {
      token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    } catch (error) {
      console.error("[auth]", error);
    }
    if (token?.role !== "admin") return NextResponse.json({ message: "Please log in again." }, { status: 401 });
    try {
      return NextResponse.json(await work(request, (await context?.params) ?? {}));
    } catch (error) {
      if (error instanceof Refuse) return NextResponse.json({ message: error.message }, { status: error.status });
      console.error("[admin]", error);
      return NextResponse.json({ message: "The server or the database did not answer. Nothing was saved. Please try again." }, { status: 500 });
    }
  };
}

/** A problem the person can solve, with a text for them. */
export class Refuse extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
