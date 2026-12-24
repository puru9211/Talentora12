
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchAllJobs } from "@/lib/jobs";

const schema = z.object({
  q: z.string().trim().min(2).max(100),
  location: z.string().trim().max(100).default("United States"),
  page: z.coerce.number().int().min(1).max(20).default(1),
  remote: z.enum(["all", "true", "false"]).default("all"),
});

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const parsed = schema.safeParse({
    q: request.nextUrl.searchParams.get("q"),
    location: request.nextUrl.searchParams.get("location"),
    page: request.nextUrl.searchParams.get("page") || 1,
    remote: request.nextUrl.searchParams.get("remote") || "all",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid search filters" },
      { status: 400 }
    );
  }

  const { q, location, page, remote } = parsed.data;

  if (
    !process.env.JOOBLE_API_KEY &&
    !process.env.JSEARCH_API_KEY
  ) {
    return NextResponse.json(
      { error: "No job provider has been configured" },
      { status: 503 }
    );
  }

  try {
    const result = await searchAllJobs({
      q,
      location,
      page,
      remote,
    });

    return NextResponse.json({
      market: "US",
      currency: "USD",
      jobs: result.jobs,
      total: result.jobs.length,
      providers: result.providers,
      generatedAt: new Date().toISOString(),
    }, {
      headers: {
        "Cache-Control": "private, max-age=30",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Job search is temporarily unavailable" },
      { status: 502 }
    );
  }
}
