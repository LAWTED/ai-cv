import { NextRequest, NextResponse } from "next/server";
import { resolvePublicResume } from "@/lib/resume-public";

type RouteParams = { username: string };

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<RouteParams> },
) {
  const { username } = await params;
  const resume = await resolvePublicResume(username, req.nextUrl.searchParams);
  if (!resume) {
    return NextResponse.json({ error: "not_found", username }, { status: 404 });
  }

  return NextResponse.json(resume, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
