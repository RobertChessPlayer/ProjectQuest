import { redirect } from "next/navigation";
import { CheckCircle2, Clock3, ShieldAlert } from "lucide-react";
import { completeQuest } from "@/app/actions";
import { AppNav } from "@/components/AppNav";
import { getUserAndProfile, needsOnboarding } from "@/lib/data";
import type { Quest } from "@/lib/types";

export default async function QuestDetailPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { completed?: string };
}) {
  const { supabase, user, profile } = await getUserAndProfile();
  if (needsOnboarding(profile)) redirect("/onboarding");

  const { data: quest } = await supabase.from("quests").select("*").eq("id", params.id).single<Quest>();
  if (!quest) redirect("/");

  const { data: completion } = await supabase
    .from("quest_completions")
    .select("id")
    .eq("user_id", user.id)
    .eq("quest_id", quest.id)
    .maybeSingle();

  return (
    <>
      <article className="stack">
        {searchParams.completed ? <div className="notice">Quest complete. XP added to your profile.</div> : null}
        <section className="panel stack">
          <div className="quest-title">
            <h1>{quest.title}</h1>
            {completion ? <CheckCircle2 color="#2f7d52" size={28} /> : null}
          </div>
          <p>{quest.objective}</p>
          <div className="tags">
            <span className="tag">{quest.category}</span>
            <span className="tag">{quest.difficulty}</span>
            <span className="tag">
              <Clock3 size={14} /> {quest.estimated_minutes}m
            </span>
            <span className="tag gold">+{quest.xp_reward} XP</span>
          </div>
        </section>
        <section className="panel">
          <h2>
            <ShieldAlert size={18} /> Safety note
          </h2>
          <p className="muted">{quest.safety_note}</p>
        </section>
        <form action={completeQuest}>
          <input type="hidden" name="quest_id" value={quest.id} />
          <button className="button" disabled={Boolean(completion)} type="submit">
            {completion ? "Already completed" : "Mark complete"}
          </button>
        </form>
      </article>
      <AppNav active="home" profile={profile} />
    </>
  );
}
