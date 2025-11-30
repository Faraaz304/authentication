import { auth } from "@/auth"; // or "./auth"
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role; // Access the role we saved in auth.js
  const currentPath = req.nextUrl.pathname;

  // 1. Redirect to login if not logged in
  // (Add any other protected routes here)
  const isProtectedRoute = 
    currentPath.startsWith("/dashboard") || 
    currentPath.startsWith("/seller") || 
    currentPath.startsWith("/admin");

  if (isProtectedRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // 2. Role Based Protection: SELLER Only
  // If user tries to go to /seller/... but role is NOT 'SELLER' (and not 'ADMIN')
  if (currentPath.startsWith("/seller") && userRole !== "SELLER" && userRole !== "ROLE_SELLER") {
    // Redirect them to home or an unauthorized page
    return NextResponse.redirect(new URL("/", req.url));
  }

  // 3. Role Based Protection: ADMIN Only
  // If user tries to go to /admin/... but role is NOT 'ADMIN'
  if (currentPath.startsWith("/admin") && userRole !== "ADMIN" && userRole !== "ROLE_ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
});

// 4. Matcher Config
// This tells Next.js: "Only run this middleware on these specific paths"
// We exclude static files (images, css) so the app stays fast.
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};