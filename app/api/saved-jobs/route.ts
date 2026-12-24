
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

const schema = z.object({
  job: z.object({
    externalId: z.string().min(1).max(200),
    source: z.enum(["Jooble", "JSearch"]),
    title: z.string().min(1).max(300),
    company: z.string().max(300),
    location: z.string().max(300),
    salary: z.string().nullable(),
    description: z.string().max(30000),
    applyUrl: z.string().url(),
    employmentType: z.string().nullable(),
    remote: z.boolean(),
    postedAt: z.string().nullable(),
  }),
});

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid job data" }, { status: 400 });
  }

  const job = parsed.data.job;

  // Reject links outside HTTPS.
  if (new URL(job.applyUrl).protocol !== "https:") {
    return NextResponse.json({ error: "Invalid application URL" }, { status: 400 });
  }

  const db = createAdminClient();

  const { data: storedJob, error: jobError } = await db
    .from("jobs")
    .upsert({
      external_id: job.externalId,
      source: job.source,
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      description: job.description,
      apply_url: job.applyUrl,
      employment_type: job.employmentType,
      is_remote: job.remote,
      posted_at: job.postedAt,
      fetched_at: new Date().toISOString(),
    }, { onConflict: "source,external_id" })
    .select("id")
    .single();

  if (jobError || !storedJob) {
    return NextResponse.json({ error: "Unable to store job" }, { status: 500 });
  }

  const { error } = await db.from("saved_jobs").upsert({
    user_id: user.id,
    job_id: storedJob.id,
  }, { onConflict: "user_id,job_id" });

  if (error) {
    return NextResponse.json({ error: "Unable to save job" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing job ID" }, { status: 400 });
  }

  const { error } = await supabase
    .from("saved_jobs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: "Unable to remove job" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
