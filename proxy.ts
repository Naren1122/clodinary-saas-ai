import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/sign-in",
  "/sign-up",
  "/",
  "/home",
]);

const isPublicApiRoute = createRouteMatcher(["/api/videos"]);

export default clerkMiddleware((auth, req) => {
  const { userId } = auth();
  const currentUrl = new URL(req.url);

  const isAccessingHomePage = currentUrl.pathname === "/home";

  const isAccessingApi = currentUrl.pathname.startsWith("/api");

  //if user is logged in and tries to access public route, except homepage redirect to home page

  if (userId && isPublicRoute(req) && !isAccessingHomePage) {
    return NextResponse.redirect(new URL("/home", req.url));
  }

  //if user is not logged in and tries to access protected route, redirect to sign in page
  if (!userId) {
    if (!isPublicRoute(req) && !isPublicApiRoute(req)) {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }
  }

  //if the request is for a protected API route and the user is logged in
  if (isAccessingApi && !isPublicApiRoute(req)) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  return NextResponse.next();
});

export const config = {
  atcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
