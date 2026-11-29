import { NextResponse } from "next/server";
import { cookies } from "next/headers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(
  request: Request,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { success: false, message: "Identificador inválido." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("parkease_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Debes iniciar sesión." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `http://127.0.0.1:8080/api/reservations/${id}/cancel`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "No fue posible conectar con el servidor.",
      },
      { status: 500 }
    );
  }
}
