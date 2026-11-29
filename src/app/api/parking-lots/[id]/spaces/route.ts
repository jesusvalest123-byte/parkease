import { NextRequest, NextResponse } from "next/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { success: false, message: "ID de parqueadero inválido." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `http://127.0.0.1:8080/api/parking-lots/${id}/spaces`,
      { cache: "no-store" }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "No fue posible consultar los espacios.",
      },
      { status: 500 }
    );
  }
}
