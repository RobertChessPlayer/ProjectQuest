import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
import { AppNav } from "@/components/AppNav";
import { getUserAndProfile, needsOnboarding } from "@/lib/data";
import { nextLevelXp } from "@/lib/progression";
import type { QuestSubmission } from "@/lib/types";

export default async function ProfilePage() {
  const { supabase, user, profile } = await getUserAndProfile();
  if (needsOnboarding(profile)) redirect("/onboarding");

  const { count: completedCount } = await supabase
    .from("quest_completions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  const { data: submissions } = await supabase
    .from("quest_submissions")
    .select("*")
    .eq("submitted_by", user.id)
    .order("created_at", { ascending: false })
    .returns<QuestSubmission[]>();

  return (
    <>
      <section className="panel stack">
        <div>
          <p className="muted">{profile!.area}</p>
          <h1>{profile!.display_name}</h1>
        </div>
        <div className="grid">
          <div className="stat">
            <span className="muted">Level</span>
            <strong>{profile!.level}</strong>
          </div>
          <div className="stat">
            <span className="muted">Completed</span>
            <strong>{completedCount ?? 0}</strong>
          </div>
        </div>
        <p className="muted">{profile!.xp} XP, {nextLevelXp(profile!.level) - profile!.xp} until next level.</p>
      </section>

      <section className="section-title">
        <h2>Your submissions</h2>
      </section>
      <div className="stack">
        {(submissions ?? []).map((submission) => (
          <article className="quest-card" key={submission.id}>
            <div className="quest-title">
              <h3>{submission.title}</h3>
              <span className={`tag ${submission.status === "rejected" ? "rose" : "gold"}`}>{submission.status}</span>
            </div>
            <p className="muted">{submission.objective}</p>
            {submission.moderator_note ? <p>{submission.moderator_note}</p> : null}
          </article>
        ))}
        {!submissions?.length ? <p className="muted">No quest submissions yet.</p> : null}
      </div>

      <form action={signOut} style={{ marginTop: 18 }}>
        <button className="button ghost" type="submit">Sign out</button>
      </form>
      <AppNav active="profile" profile={profile} />
    </>
  );
}
