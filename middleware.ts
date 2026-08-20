import { NextResponse, type NextRequest } from "next/server";

// Sets an anonymous session cookie for rate limiting + analytics. No auth.
export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  if (!req.cookies.get("pf_session")) {
    res.cookies.set("pf_session", crypto.randomUUID(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 31536000,
      path: "/",
    });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|pdf|ico|webp)).*)"],
};
