import { NextResponse } from "next/server";
import { getRates } from "@/lib/providers";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await getRates();
  return NextResponse.json(payload, {
    headers: {
      // El cliente repolea cada 60s; el CDN sirve la copia caliente mientras
      // se revalida en background para que nadie vea un skeleton dos veces.
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
