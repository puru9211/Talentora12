
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <nav className="flex justify-between items-center px-8 py-5 bg-white border-b">
        <h1 className="text-2xl font-bold text-blue-700">
          Talentora
        </h1>

        <div className="flex gap-6">
          <Link href="/jobs">Find Jobs</Link>
          <Link href="/login">Login</Link>
          <Link href="/pricing">Pricing</Link>
        </div>
      </nav>

      <section className="max-w-5xl mx-auto text-center px-6 py-28">
        <p className="text-blue-600 font-semibold">
          YOUR NEXT CAREER STARTS HERE
        </p>

        <h2 className="text-5xl font-bold mt-5">
          Find Your Dream Job in the USA
        </h2>

        <p className="text-slate-500 text-lg mt-6">
          Discover professional opportunities, manage applications
          and accelerate your career with AI.
        </p>

        <Link
          href="/jobs"
          className="inline-block bg-blue-600 text-white px-8 py-4 rounded-xl mt-9"
        >
          Explore Jobs
        </Link>
      </section>
    </main>
  );
}
