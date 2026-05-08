import { redirect } from "next/navigation";
import { moderateSubmission } from "@/app/actions";
import { AppNav } from "@/components/AppNav";
import { getUserAndProfile, needsOnboarding } from "@/lib/data";
import type { QuestSubmission } from "@/lib/types";

export default async function ModeratePage() {
  const { supabase, profile } = await getUserAndProfile();
  if (needsOnboarding(profile)) redirect("/onboarding");
  if (!profile?.is_admin) redirect("/");

  const { data: submissions } = await supabase
    .from("quest_submissions")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .returns<QuestSubmission[]>();

  return (
    <>
      <section className="section-title">
        <h1>Moderation queue</h1>
      </section>
      <div className="stack">
        {(submissions ?? []).map((submission) => (
          <article className="quest-card" key={submission.id}>
            <div className="quest-title">
              <h3>{submission.title}</h3>
              <span className="tag gold">{submission.difficulty}</span>
            </div>
            <p>{submission.objective}</p>
            <p className="muted">{submission.safety_note}</p>
            <form className="stack" action={moderateSubmission}>
              <input type="hidden" name="submission_id" value={submission.id} />
              <div className="field">
                <label htmlFor={`reason-${submission.id}`}>Moderator note</label>
                <input id={`reason-${submission.id}`} name="reason" placeholder="Optional note" />
              </div>
              <div className="grid">
                <button className="button" name="decision" value="approved" type="submit">Approve</button>
                <button className="button secondary" name="decision" value="rejected" type="submit">Reject</button>
              </div>
            </form>
          </article>
        ))}
        {!submissions?.length ? <p className="muted">No pending submissions.</p> : null}
      </div>
      <AppNav active="moderate" profile={profile} />
    </>
  );
}
