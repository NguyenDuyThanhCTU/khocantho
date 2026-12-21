import { NextResponse } from "next/server";
import { submitQuote } from "@/lib/dashboard";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const idempotencyKey = request.headers.get("Idempotency-Key");
  if (!body || !idempotencyKey || !/^[\w-]{16,80}$/.test(idempotencyKey)) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
  const quote = {
    fullName: typeof body.fullName === "string" ? body.fullName.trim() : "",
    phone: typeof body.phone === "string" ? body.phone.trim() : "",
    message: typeof body.message === "string" ? body.message.trim().slice(0, 5000) : "",
    destination: typeof body.destination === "string" ? body.destination.trim() : "",
    weight: typeof body.weight === "string" ? body.weight.trim().slice(0, 50) : "",
  };
  if (!quote.fullName || quote.fullName.length > 255 ||
      !/^[+\d().\s-]{8,30}$/.test(quote.phone) ||
      !quote.destination || quote.destination.length > 120) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
  try {
    if (await submitQuote(quote, idempotencyKey)) return NextResponse.json({ success: true });
  } catch {
    // The client can retry with the same idempotency key.
  }
  return NextResponse.json({ success: false }, { status: 502 });
}
