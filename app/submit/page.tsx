import { redirect } from "next/navigation";
import { Send } from "lucide-react";
import { submitQuest } from "@/app/actions";
import { AppNav } from "@/components/AppNav";
import { getUserAndProfile, needsOnboarding } from "@/lib/data";
import { categories, difficulties } from "@/lib/types";

export default async function SubmitPage({ searchParams }: { searchParams: { message?: string; error?: string } }) {
  const { profile } = await getUserAndProfile();
  if (needsOnboarding(profile)) redirect("/onboarding");

  return (
    <>
      <section className="section-title">
        <h1>Create a quest</h1>
      </section>
      {searchParams.message ? <div className="notice">{searchParams.message}</div> : null}
      {searchParams.error ? <div className="error">{searchParams.error}</div> : null}
      <form className="form-card" action={submitQuest}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" required maxLength={80} placeholder="Sketch a doorway you usually ignore" />
        </div>
        <div className="field">
          <label htmlFor="objective">Objective</label>
          <textarea id="objective" name="objective" required placeholder="Describe exactly what the user should do." />
        </div>
        <div className="grid">
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" required>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="difficulty">Difficulty</label>
            <select id="difficulty" name="difficulty" required>
              {difficulties.map((difficulty) => (
                <option key={difficulty}>{difficulty}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid">
          <div className="field">
            <label htmlFor="estimated_minutes">Minutes</label>
            <input id="estimated_minutes" name="estimated_minutes" type="number" min={5} max={180} required defaultValue={20} />
          </div>
          <div className="field">
            <label htmlFor="area_tag">Area tag</label>
            <input id="area_tag" name="area_tag" placeholder={profile?.area ?? "Optional"} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="safety_note">Safety note</label>
          <textarea id="safety_note" name="safety_note" required placeholder="Keep it public, legal, kind, and optional-cost." />
        </div>
        <button className="button" type="submit">
          <Send size={18} /> Submit for review
        </button>
      </form>
      <AppNav active="submit" profile={profile} />
    </>
  );
}
