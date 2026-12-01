import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'

export const authOptions = {
  providers: [
    // Credentials provider for JWT-based auth (from .NET backend)
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text', placeholder: 'example@laundry.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Call the .NET API for authentication
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: credentials?.email,
            password: credentials?.password,
          }),
        })
        const user = await res.json()
        
        if (res.ok && user) {
          return { id: user.id, email: user.email, name: user.name, role: user.role, token: user.token }
        }
        return null
      },
    }),
    // Google provider for future use
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt' as const,
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
  },
  callbacks: {
      async jwt({ token, user }: { token: any; user: any }) {
        if (user) {
          token.id = user.id
          token.email = user.email
          token.name = user.name
          token.role = user.role
          token.token = user.token
        }
        return token
      },
      async session({ session, token }: { session: any; token: any }) {
        if (token) {
          session.user.id = token.id as string
          session.user.email = token.email as string
          session.user.name = token.name as string
          session.user.role = token.role as string
          session.user.token = token.token as string
        }
        return session
      },
    },
}

// NextAuth handler
const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
