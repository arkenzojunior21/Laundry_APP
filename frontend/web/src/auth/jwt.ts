import { jwtCallback } from 'next-auth/jwt'

// Custom JWT callback that handles token refresh and role-based access
const customJwtCallback = async ({ token, user }: any) => {
  // Persist user role and ID from sign-in
  if (user) {
    token.id = user.id
    token.role = user.role
    token.name = user.name
    token.email = user.email
  }
  return token
}

export { customJwtCallback }
