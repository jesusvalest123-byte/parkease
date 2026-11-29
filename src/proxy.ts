
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const roleDestinations = {
  driver: "/driver/dashboard",
  owner: "/owner/dashboard",
  admin: "/admin/dashboard",
} as const;

type UserRole = keyof typeof roleDestinations;

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("parkease_token")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error("JWT_SECRET no está configurado.");
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    const role = payload.role;

    if (
      typeof role !== "string" ||
      !Object.hasOwn(roleDestinations, role)
    ) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const destination = roleDestinations[role as UserRole];
    const allowedPrefix = `/${role}/`;

    if (!request.nextUrl.pathname.startsWith(allowedPrefix)) {
      return NextResponse.redirect(new URL(destination, request.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: [
    "/driver/:path*",
    "/owner/:path*",
    "/admin/:path*",
  ],
};
