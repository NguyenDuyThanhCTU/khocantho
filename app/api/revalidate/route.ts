import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { DASHBOARD_CACHE_TAG } from "@/lib/dashboard-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_AGE = 5 * 60 * 1000;

export async function POST(request: Request) {
  const secret = process.env.REVALIDATION_SECRET?.trim();
  const siteKey = process.env.DASHBOARD_PUBLIC_SITE_KEY?.trim();
  const timestamp = request.headers.get("x-revalidate-timestamp")?.trim();
  const signature = request.headers.get("x-revalidate-signature")?.trim().replace(/^sha256=/i, "");
  if (!siteKey || !secret) {
    return NextResponse.json({ success: false, errorCode: "revalidation_not_configured" }, { status: 503 });
  }
  if (request.headers.get("x-public-site-key")?.trim() !== siteKey ||
      !timestamp || !/^\d{13}$/.test(timestamp) || Math.abs(Date.now() - Number(timestamp)) > MAX_AGE ||
      !signature || !/^[a-f\d]{64}$/i.test(signature)) {
    return NextResponse.json({ success: false, errorCode: "invalid_revalidation_credentials" }, { status: 401 });
  }

  const raw = await request.text();
  const expected = createHmac("sha256", secret).update(`${timestamp}.${raw}`).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) {
    return NextResponse.json({ success: false, errorCode: "invalid_revalidation_signature" }, { status: 401 });
  }

  const payload = await new Response(raw).json().catch(() => null);
  if (!payload || typeof payload.event !== "string" || !payload.event.trim()) {
    return NextResponse.json({ success: false, errorCode: "invalid_revalidation_payload" }, { status: 400 });
  }
  const healthCheck = payload.event === "health.check";
  if (!healthCheck) {
    revalidateTag(DASHBOARD_CACHE_TAG);
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
    revalidatePath("/sitemap.txt");
  }
  return NextResponse.json({
    success: true,
    status: "accepted",
    event: payload.event,
    eventId: payload.eventId,
    contractVersion: "frontend-revalidation-v2",
    ackVersion: "frontend-revalidation-ack-v1",
    receiverVersion: "an-tam-express-1",
    acceptedTags: healthCheck ? [] : [DASHBOARD_CACHE_TAG],
    acceptedPaths: healthCheck ? [] : ["/", "/sitemap.xml", "/sitemap.txt"],
    errors: [],
  });
}
