import { NextRequest, NextResponse } from "next/server";

// Dev only: passes the data toggle's choice (?data=worst) to the services, and
// remembers it in a cookie so it survives clicking through to other pages.
// `?data=live` goes back to the CMS. Does nothing in production.
const PARAM = "data";
const COOKIE = "csipro-fixture";
const HEADER = "x-csipro-fixture";

export function middleware(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") return NextResponse.next();

  const fromUrl = request.nextUrl.searchParams.get(PARAM);
  const set = fromUrl ?? request.cookies.get(COOKIE)?.value ?? "live";

  const headers = new Headers(request.headers);
  if (set !== "live") headers.set(HEADER, set);

  const response = NextResponse.next({ request: { headers } });
  if (fromUrl === "live") response.cookies.delete(COOKIE);
  else if (fromUrl) response.cookies.set(COOKIE, fromUrl, { path: "/" });
  return response;
}

export const config = {
  matcher: ["/((?!_next/|api/|favicon.ico).*)"],
};
