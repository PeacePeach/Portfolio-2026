import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

export function proxy(request: NextRequest) {
  const password = process.env.PORTFOLIO_ACCESS_PASSWORD;
  const auth = request.headers.get("authorization") || "";
  if (password && auth.startsWith("Basic ")) {
    try {
      const decoded = Buffer.from(auth.slice(6), "base64").toString("utf8");
      const separator = decoded.indexOf(":");
      const supplied = Buffer.from(decoded.slice(separator + 1));
      const expected = Buffer.from(password);
      if (separator >= 0 && supplied.length === expected.length && timingSafeEqual(supplied, expected)) {
        const response = NextResponse.next();
        response.headers.set("Cache-Control", "private, no-store");
        return response;
      }
    } catch {}
  }
  return new NextResponse("This portfolio is private. Enter the access password to continue.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Private Portfolio", charset="UTF-8"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
