"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function register(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (!data.session) {
      setMessage("Check your email to confirm your account, then sign in.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-screen grid place-items-center bg-slate-50 p-5">
      <form onSubmit={register} className="w-full max-w-md bg-white rounded-2xl p-8 shadow-sm space-y-5">
        <Link href="/" className="text-2xl font-bold text-blue-700">Talentora</Link>
        <h1 className="text-3xl font-bold">Create your account</h1>
        <input required autoComplete="name" placeholder="Full name"
          className="w-full border rounded-lg p-3" value={name}
          onChange={event => setName(event.target.value)} />
        <input required type="email" autoComplete="email" placeholder="Email address"
          className="w-full border rounded-lg p-3" value={email}
          onChange={event => setEmail(event.target.value)} />
        <input required type="password" minLength={8} autoComplete="new-password"
          placeholder="Password (at least 8 characters)"
          className="w-full border rounded-lg p-3" value={password}
          onChange={event => setPassword(event.target.value)} />
        {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
        {message && <p role="status" className="text-green-700 text-sm">{message}</p>}
        <button disabled={loading}
          className="w-full bg-blue-600 text-white rounded-lg p-3 disabled:opacity-60">
          {loading ? "Creating account..." : "Create account"}
        </button>
        <p className="text-sm text-center">
          Already registered? <Link className="text-blue-600" href="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
