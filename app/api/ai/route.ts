
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { openai } from "@/lib/ai";
import { z } from "zod";

const schema = z.object({
  task: z.enum([
    "resume",
    "interview",
    "career",
    "jobmatch",
  ]),
  prompt: z.string().trim().min(10).max(6000),
});

const instructions = {
  resume: "Improve the user's resume while preserving factual accuracy. Never invent qualifications.",
  interview: "Create practical interview questions and explain how to structure strong answers.",
  career: "Provide practical professional career guidance.",
  jobmatch: "Evaluate how the supplied skills relate to a job description. Explain strengths and gaps.",
};

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const parsed = schema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const admin = createAdminClient();

    const { data: subscription } = await admin
      .from("subscriptions")
      .select("plan,status")
      .eq("user_id", user.id)
      .maybeSingle();

    const premium = subscription?.status === "active" &&
      ["professional", "premium"].includes(subscription.plan);

    if (!premium) {
      return NextResponse.json({
        error: "Upgrade to a paid plan to use AI career tools.",
      }, { status: 403 });
    }

    const { count } = await admin
      .from("ai_usage")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", new Date(Date.now() - 86400000).toISOString());

    if ((count ?? 0) >= 20) {
      return NextResponse.json({
        error: "Daily AI usage limit reached.",
      }, { status: 429 });
    }

    const { task, prompt } = parsed.data;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: instructions[task],
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 1500,
    });

    const { error: usageError } = await admin
      .from("ai_usage")
      .insert({ user_id: user.id, feature: task });

    if (usageError) throw usageError;

    return NextResponse.json({
      result: completion.choices[0]?.message.content || "",
    });
  } catch {
    return NextResponse.json(
      { error: "AI assistant is temporarily unavailable." },
      { status: 500 }
    );
  }
}
