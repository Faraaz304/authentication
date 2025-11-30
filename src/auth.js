import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

// ---------------------------------------------------------
// HELPER FUNCTION: This runs when the token is expired
// ---------------------------------------------------------
async function refreshAccessToken(token) {
  try {
    const response = await fetch("YOUR_BACKEND_URL/api/refresh-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refreshToken: token.refreshToken,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    // Success! Return the updated token data
    return {
      ...token,
      accessToken: refreshedTokens.token, // Update with new Access Token
      // If backend returns a new refresh token, use it. Otherwise keep the old one.
      refreshToken: refreshedTokens.refreshToken ?? token.refreshToken, 
      // Update expiration time (Current time + 24 hours in milliseconds)
      expiresAt: Date.now() + 86400 * 1000, 
    };
  } catch (error) {
    console.log("RefreshAccessTokenError", error);
    // If refresh fails, return an error so the frontend knows to force logout
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

// ---------------------------------------------------------
// MAIN CONFIGURATION
// ---------------------------------------------------------
export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      // 1. The Login Logic
      async authorize(credentials) {
        try {
          // Send email/password to your Backend
          const res = await fetch("YOUR_BACKEND_URL/api/login", {
            method: "POST",
            body: JSON.stringify(credentials),
            headers: { "Content-Type": "application/json" },
          });

          const user = await res.json();

          // If login failed
          if (!res.ok || !user) return null;

          // If login success, return the object to NextAuth
          // This object MUST match what your backend returns
          return {
            id: user.userid,          // Mapping 'userid' to 'id'
            role: user.role,          // Saving the role
            accessToken: user.token,  // Saving the access token
            refreshToken: user.refreshToken, // Saving the refresh token
            expiresAt: Date.now() + 86400 * 1000, // Set expiry (24 hours from now)
          };
        } catch (error) {
          console.log("Login error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    // 2. The Storage Logic (The JWT Callback)
    // This runs constantly. It decides if we need to refresh the token.
    async jwt({ token, user }) {
      // Scenario A: Initial Sign In
      if (user) {
        return {
          ...token,
          id: user.id,
          role: user.role,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          expiresAt: user.expiresAt,
        };
      }

      // Scenario B: Token is still valid (Current time < Expiry time)
      if (Date.now() < token.expiresAt) {
        return token;
      }

      // Scenario C: Token Expired -> CALL THE REFRESH FUNCTION
      console.log("Access token expired, refreshing...");
      return await refreshAccessToken(token);
    },

    // 3. The Frontend Access Logic (The Session Callback)
    // This controls what your React components can see
    async session({ session, token }) {
      // Pass the data from the token to the session
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.accessToken = token.accessToken; // (Optional: if you need to make fetches from client)
      session.error = token.error; // Pass error if refresh failed
      return session;
    },
  },
  // Settings
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login", // Redirect here if not logged in
  },
});