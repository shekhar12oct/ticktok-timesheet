import NextAuth, { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const DUMMY_USER = {
  email: "demo@example.com",
  password: "password123",
  name: "Demo User",
};

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "demo@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (
          credentials?.email === DUMMY_USER.email &&
          credentials?.password === DUMMY_USER.password
        ) {
          return { id: "1", email: DUMMY_USER.email, name: DUMMY_USER.name };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET ?? "dev-secret-key",
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };