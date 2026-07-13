import { NextRequest, NextResponse } from "next/server";
import { resolvePublicResume } from "@/lib/resume-public";

// Unauthenticated public JSON endpoint (SEO / agent friendly). It MUST go
// through resolvePublicResume so it serves the same redacted projection as
// /:username.json — phone, WeChat/QQ contacts and birthday stripped, email and
// public links kept. Reading the raw row here would re-open the leak the rest
// of this change closes.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const resume = await resolvePublicResume(username, req.nextUrl.searchParams);
  if (!resume) return NextResponse.json({ error: "not found" }, { status: 404 });

  return NextResponse.json(resume, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
