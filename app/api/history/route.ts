import { NextResponse } from "next/server";
import { getHistory } from "@/lib/providers/bcrp";

export const dynamic = "force-dynamic";

const ALLOWED = [7, 30, 90];

export async function GET(request: Request) {
  const raw = Number(new URL(request.url).searchParams.get("days"));
  const days = ALLOWED.includes(raw) ? raw : 30;

  try {
    const payload = await getHistory(days);
    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: `No se pudo leer la serie del BCRP: ${(err as Error).message}` },
      { status: 502 },
    );
  }
}
