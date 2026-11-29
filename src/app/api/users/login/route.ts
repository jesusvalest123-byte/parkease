import { NextResponse } from "next/server";

type UserRole = "driver" | "owner" | "admin";

type BackendLoginResponse =
  | {
      success: false;
      message: string;
    }
  | {
      success: true;
      message: string;
      token: string;
      user: User;
    };

type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

function isBackendLoginResponse(value: unknown): value is BackendLoginResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const result = value as Record<string, unknown>;
  if (
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    return false;
  }

  if (!result.success) {
    return true;
  }

  if (
    typeof result.token !== "string" ||
    result.token.length === 0 ||
    typeof result.user !== "object" ||
    result.user === null
  ) {
    return false;
  }

  const user = result.user as Record<string, unknown>;
  return (
    typeof user.id === "number" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    (user.role === "driver" || user.role === "owner" || user.role === "admin")
  );
}

export async function POST(request: Request) {
  const backendUrl = new URL(
    "/api/users/login",
    process.env.PARKEASE_API_URL ?? "http://127.0.0.1:8080",
  );
  let backendResponse: Response;

  try {
    backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      return NextResponse.json(
        {
          success: false,
          message: "No fue posible conectar con el servidor de ParkEase.",
        },
        { status: 502 },
      );
    }

    throw error;
  }

  const responseBody = await backendResponse.text();
  let result: unknown;

  try {
    result = JSON.parse(responseBody);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "El servidor devolvió una respuesta inválida.",
      },
      { status: 502 },
    );
  }

  if (!isBackendLoginResponse(result)) {
    return NextResponse.json(
      {
        success: false,
        message: "El servidor devolvió una respuesta inválida.",
      },
      { status: 502 },
    );
  }

  if (!backendResponse.ok || !result.success) {
    return NextResponse.json(
      { success: false, message: result.message },
      { status: backendResponse.status },
    );
  }

  const response = NextResponse.json({
    success: true,
    message: result.message,
    user: result.user,
  });

  response.cookies.set("parkease_token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  return response;
}
