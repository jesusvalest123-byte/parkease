import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const locality = request.nextUrl.searchParams.get("locality");

    const backendUrl = new URL(
      "http://127.0.0.1:8080/api/parking-lots/"
    );

    if (locality) {
      backendUrl.searchParams.set("locality", locality);
    }

    const response = await fetch(backendUrl.toString(), {
      cache: "no-store",
    });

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
