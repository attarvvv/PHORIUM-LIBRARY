import { getUserByEmail } from "@/lib/actions"
import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { compare } from "bcryptjs"

export const authOptions = {
    pages:{
        signIn:"/login"
    },
    providers: [
  CredentialsProvider({
    async authorize(credentials, req) {
      const email = credentials.email
      const pw = credentials.pw
    
      //2
      const user = await getUserByEmail(email)
      if (!user) return null

      //3
      const isValid = await compare(credentials.pw, user.pw)
      if (!isValid) return null

      //4
      return{
        id: user.id,
        email: user.email,
        name: user.username,
        role: user.role 
      }
    }
  })
],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role; 
        token.username = user.username;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;  
      session.user.username = token.username
      return session;
    },
  },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }