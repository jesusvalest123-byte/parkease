import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function forwardToBackend(request: Request, context: RouteContext) {
  const token = (await cookies()).get("parkease_token")?.value;

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Debes iniciar sesión para continuar." },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  const baseUrl = process.env.PARKEASE_API_URL ?? "http://127.0.0.1:8080";
  const incomingUrl = new URL(request.url);
  const backendUrl = new URL(
    `/api/${path.map((segment) => encodeURIComponent(segment)).join("/")}${incomingUrl.search}`,
    baseUrl,
  );
  const headers = new Headers();
  const contentType = request.headers.get("content-type");

  if (contentType) {
    headers.set("Content-Type", contentType);
  }
  headers.set("Authorization", `Bearer ${token}`);

  const method = request.method;
  const body =
    method === "GET" || method === "HEAD"
      ? undefined
      : await request.arrayBuffer();
  let backendResponse: Response;

  try {
    backendResponse = await fetch(backendUrl, {
      method,
      headers,
      body,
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

  const responseHeaders = new Headers({
    "Cache-Control": "no-store",
  });
  const backendContentType = backendResponse.headers.get("content-type");

  if (backendContentType) {
    responseHeaders.set("Content-Type", backendContentType);
  }

  const responseBody =
    backendResponse.status === 204 ||
    backendResponse.status === 205 ||
    backendResponse.status === 304
      ? null
      : await backendResponse.arrayBuffer();

  return new Response(responseBody, {
    status: backendResponse.status,
    headers: responseHeaders,
  });
}

export const GET = forwardToBackend;
export const POST = forwardToBackend;
export const PUT = forwardToBackend;
export const PATCH = forwardToBackend;
export const DELETE = forwardToBackend;
