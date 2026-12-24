
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto p-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-blue-700">
          Talentora<span className="text-slate-900">.</span>
        </Link>

        <div className="hidden md:flex items-center gap-7 text-sm font-medium">
          <Link href="/jobs">Find Jobs</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/dashboard">Dashboard</Link>
        </div>

        <div className="flex gap-3">
          <Link href="/login" className="px-4 py-2">
            Login
          </Link>
          <Link href="/register"
            className="bg-blue-600 text-white rounded-lg px-4 py-2">
            Get Started
          </Link>
        </div>
      </nav>
    </header>
  );
}
