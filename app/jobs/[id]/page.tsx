import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: job, error } = await supabase
    .from("jobs")
    .select("title,company,location,salary,description,apply_url,employment_type,is_remote")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!job) notFound();

  return (
    <main className="max-w-4xl mx-auto px-5 py-12">
      <h1 className="text-4xl font-bold">{job.title}</h1>
      <p className="text-slate-600 mt-2">
        {[job.company, job.location].filter(Boolean).join(" · ")}
      </p>
      <div className="flex flex-wrap gap-2 mt-5 text-sm">
        {job.employment_type && (
          <span className="bg-slate-100 px-3 py-1 rounded-full">{job.employment_type}</span>
        )}
        {job.is_remote && (
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">Remote</span>
        )}
      </div>
      {job.salary && <p className="text-green-700 font-semibold mt-5">{job.salary}</p>}
      {job.description && (
        <p className="whitespace-pre-line mt-8">{job.description}</p>
      )}
      {job.apply_url && (
        <a href={job.apply_url} target="_blank" rel="noopener noreferrer"
          className="inline-block mt-8 bg-blue-600 text-white px-5 py-3 rounded-lg">
          Apply for this job
        </a>
      )}
    </main>
  );
}
