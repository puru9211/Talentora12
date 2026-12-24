
import Link from "next/link";
import Navbar from "@/components/navbar";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="bg-slate-950 text-white">
          <div className="max-w-7xl mx-auto px-6 py-24">
            <span className="text-blue-400 font-semibold">
              YOUR NEXT CAREER STARTS HERE
            </span>

            <h1 className="text-5xl md:text-7xl font-bold mt-5 max-w-3xl">
              Find work that moves your career forward.
            </h1>

            <p className="text-slate-300 mt-6 max-w-xl text-lg">
              Explore opportunities across America with smarter
              job discovery and AI-powered career tools.
            </p>

            <Link href="/jobs"
              className="inline-block bg-blue-600 rounded-lg px-7 py-4 mt-8 font-semibold">
              Explore US jobs →
            </Link>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold">
            Everything you need for your next move.
          </h2>

          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {[
              ["Smart job discovery", "Search opportunities from multiple job sources."],
              ["Career intelligence", "Improve your resume and prepare for interviews."],
              ["Track your progress", "Organize saved jobs and application activity."],
            ].map(([title, description]) => (
              <div key={title}
                className="bg-white border rounded-2xl p-7">
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="text-slate-500 mt-3">{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
