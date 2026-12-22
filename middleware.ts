import { NextResponse, type NextRequest } from "next/server";

const CANONICAL_HOST = "khocantho.klatexpress.com";

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? request.nextUrl.hostname)
    .replace(/:\d+$/, "")
    .toLowerCase();
  const forwardedProtocol = request.headers.get("x-forwarded-proto")
    ?.split(",")[0].trim().toLowerCase();
  const isHttp = forwardedProtocol
    ? forwardedProtocol === "http"
    : request.nextUrl.protocol === "http:";

  if (host !== "www." + CANONICAL_HOST && !(host === CANONICAL_HOST && isHttp)) {
    return NextResponse.next();
  }

  const destination = new URL("https://" + CANONICAL_HOST);
  destination.pathname = request.nextUrl.pathname;
  destination.search = request.nextUrl.search;
  return NextResponse.redirect(destination, 301);
}
