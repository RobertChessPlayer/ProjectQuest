"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { categories, difficulties } from "@/lib/types";
import type { Difficulty, QuestCategory } from "@/lib/types";

function clean(value: FormDataEntryValue | null) {
  return String(value ?? "").trim();
}

function failIfError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

function assertCategory(value: string): QuestCategory {
  if (!categories.includes(value as QuestCategory)) throw new Error("Choose a valid category.");
  return value as QuestCategory;
}

function assertDifficulty(value: string): Difficulty {
  if (!difficulties.includes(value as Difficulty)) throw new Error("Choose a valid difficulty.");
  return value as Difficulty;
}

export async function signIn(formData: FormData) {
  const email = clean(formData.get("email")).toLowerCase();
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`
    }
  });

  if (error) redirect(`/login?message=${encodeURIComponent(error.message)}`);
  redirect(`/login?message=${encodeURIComponent("Check your email for a magic link.")}`);
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function saveProfile(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const displayName = clean(formData.get("display_name"));
  const area = clean(formData.get("area"));
  if (!displayName || !area) redirect("/onboarding?error=Profile details are required.");

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (existingProfile) {
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName, area })
      .eq("id", user.id);
    failIfError(error);
  } else {
    const { error } = await supabase.from("profiles").insert({
      id: user.id,
      display_name: displayName,
      area
    });
    failIfError(error);
  }

  revalidatePath("/");
  redirect("/");
}

export async function completeQuest(formData: FormData) {
  const questId = clean(formData.get("quest_id"));
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: quest } = await supabase
    .from("quests")
    .select("id, xp_reward")
    .eq("id", questId)
    .single();
  if (!quest) redirect("/");

  const { data: wasCompleted, error } = await supabase.rpc("complete_quest", { p_quest_id: quest.id });
  failIfError(error);

  revalidatePath("/");
  revalidatePath("/profile");
  redirect(`/quests/${quest.id}${wasCompleted ? "?completed=1" : ""}`);
}

export async function submitQuest(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const title = clean(formData.get("title"));
  const objective = clean(formData.get("objective"));
  const category = assertCategory(clean(formData.get("category")));
  const difficulty = assertDifficulty(clean(formData.get("difficulty")));
  const estimatedMinutes = Number(clean(formData.get("estimated_minutes")));
  const areaTag = clean(formData.get("area_tag")) || null;
  const safetyNote = clean(formData.get("safety_note"));

  if (!title || !objective || !safetyNote || !Number.isFinite(estimatedMinutes)) {
    redirect("/submit?error=Please fill out every required field.");
  }

  const { error } = await supabase.from("quest_submissions").insert({
    submitted_by: user.id,
    title,
    objective,
    category,
    difficulty,
    estimated_minutes: estimatedMinutes,
    area_tag: areaTag,
    safety_note: safetyNote,
    status: "pending"
  });
  failIfError(error);

  revalidatePath("/profile");
  redirect("/submit?message=Quest submitted for review.");
}

export async function moderateSubmission(formData: FormData) {
  const submissionId = clean(formData.get("submission_id"));
  const decision = clean(formData.get("decision"));
  const reason = clean(formData.get("reason"));
  if (decision !== "approved" && decision !== "rejected") {
    throw new Error("Choose a valid moderation decision.");
  }
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();
  if (!profile?.is_admin) redirect("/");

  const { data: submission } = await supabase
    .from("quest_submissions")
    .select("*")
    .eq("id", submissionId)
    .single();
  if (!submission) redirect("/moderate");

  if (decision === "approved") {
    const { error } = await supabase.from("quests").insert({
      title: submission.title,
      objective: submission.objective,
      category: submission.category,
      difficulty: submission.difficulty,
      estimated_minutes: submission.estimated_minutes,
      area_tag: submission.area_tag,
      safety_note: submission.safety_note,
      xp_reward: submission.difficulty === "bold" ? 50 : submission.difficulty === "medium" ? 35 : 20,
      author_id: submission.submitted_by
    });
    failIfError(error);
  }

  const { error: updateError } = await supabase
    .from("quest_submissions")
    .update({ status: decision === "approved" ? "approved" : "rejected", moderator_note: reason })
    .eq("id", submissionId);
  failIfError(updateError);

  const { error: actionError } = await supabase.from("moderation_actions").insert({
    moderator_id: user.id,
    submission_id: submissionId,
    decision,
    reason
  });
  failIfError(actionError);

  revalidatePath("/moderate");
  redirect("/moderate");
}
