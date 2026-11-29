
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("parkease_token")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Debes iniciar sesión para realizar una reserva.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(
      "http://127.0.0.1:8080/api/reservations/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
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
