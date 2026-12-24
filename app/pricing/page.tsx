"use client";

import { useState } from "react";

type Plan = "professional" | "premium";

const plans: { name: string; plan: Plan; price: string; features: string[] }[] = [
  {
    name: "Professional",
    plan: "professional",
    price: "$9.99",
    features: ["Advanced job search", "AI career tools"],
  },
  {
    name: "Premium",
    plan: "premium",
    price: "$19.99",
    features: ["Everything in Professional", "Expanded AI career tools"],
  },
];

export default function PricingPage() {
  const [loadingPlan, setLoadingPlan] = useState<Plan | null>(null);
  const [error, setError] = useState("");

  async function subscribe(plan: Plan) {
    setLoadingPlan(plan);
    setError("");

    try {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to start checkout");
      }
      if (typeof result.url !== "string") {
        throw new Error("Checkout did not return a payment link");
      }

      window.location.assign(result.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to start checkout");
      setLoadingPlan(null);
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-5 py-16">
      <h1 className="text-4xl font-bold text-center">Choose your plan</h1>
      <p className="text-slate-500 text-center mt-3">
        Find the tools that fit your career search.
      </p>
      {error && <p role="alert" className="text-red-600 text-center mt-6">{error}</p>}
      <div className="grid md:grid-cols-2 gap-6 mt-10">
        {plans.map(item => (
          <section key={item.plan} className="bg-white border rounded-2xl p-7">
            <h2 className="text-2xl font-bold">{item.name}</h2>
            <p className="text-3xl font-bold mt-4">
              {item.price}<span className="text-base font-normal text-slate-500"> / month</span>
            </p>
            <ul className="space-y-2 mt-6">
              {item.features.map(feature => <li key={feature}>• {feature}</li>)}
            </ul>
            <button
              type="button"
              disabled={loadingPlan !== null}
              onClick={() => subscribe(item.plan)}
              className="w-full mt-7 bg-blue-600 text-white rounded-lg p-3 disabled:opacity-60"
            >
              {loadingPlan === item.plan ? "Loading checkout..." : "Choose plan"}
            </button>
          </section>
        ))}
      </div>
    </main>
  );
}
