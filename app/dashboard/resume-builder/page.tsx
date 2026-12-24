import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ResumeBuilderPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: resumes, error } = await supabase
    .from("resume_documents")
    .select("id,name,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (
    <main>
      <h1 className="text-3xl font-bold">Resume builder</h1>
      <p className="text-slate-500 mt-2">Your saved resume documents.</p>
      <div className="space-y-3 mt-8">
        {resumes.map(resume => (
          <article key={resume.id} className="bg-white border rounded-xl p-5">
            <h2 className="font-semibold">{resume.name}</h2>
            <p className="text-sm text-slate-500 mt-1">
              Added {new Date(resume.created_at).toLocaleDateString()}
            </p>
          </article>
        ))}
        {resumes.length === 0 && (
          <p className="text-slate-500">
            No resumes saved yet. Visit <Link href="/dashboard/ai-career" className="text-blue-600">AI career tools</Link> for help improving your resume.
          </p>
        )}
      </div>
    </main>
  );
}
