
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function SavedJobsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data } = await supabase
    .from("saved_jobs")
    .select("id,created_at,jobs(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="text-3xl font-bold">Saved Jobs</h1>
      <p className="text-slate-500 mt-2">Your bookmarked opportunities.</p>

      <div className="space-y-4 mt-8">
        {data?.map(item => {
          const job = Array.isArray(item.jobs) ? item.jobs[0] : item.jobs;

          if (!job) return null;

          return (
            <article key={item.id} className="bg-white border rounded-xl p-5">
              <h2 className="font-bold text-xl">{job.title}</h2>
              <p className="text-slate-500">{job.company}</p>
              <p className="text-sm mt-3">{job.location}</p>
              {job.apply_url && (
                <a href={job.apply_url} target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-4 text-blue-600">
                  View original vacancy →
                </a>
              )}
            </article>
          );
        })}
        {!data?.length && (
          <p className="text-slate-500">No saved jobs yet.</p>
        )}
      </div>
    </div>
  );
}
