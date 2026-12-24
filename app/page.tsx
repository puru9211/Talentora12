
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-screen grid place-items-center bg-slate-50 p-5">
      <form onSubmit={login}
        className="w-full max-w-md bg-white rounded-2xl p-8 shadow-sm space-y-5">
        <Link href="/" className="text-2xl font-bold text-blue-700">
          Talentora
        </Link>
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="text-slate-500">Sign in to your career dashboard.</p>

        <input required type="email" placeholder="Email address"
          className="w-full border rounded-lg p-3"
          value={email} onChange={e => setEmail(e.target.value)} />

        <input required type="password" placeholder="Password"
          className="w-full border rounded-lg p-3"
          value={password} onChange={e => setPassword(e.target.value)} />

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button disabled={loading}
          className="w-full bg-blue-600 text-white rounded-lg p-3">
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="text-sm text-center">
          New to Talentora? <Link className="text-blue-600" href="/register">Create account</Link>
        </p>
      </form>
    </main>
  );
}
