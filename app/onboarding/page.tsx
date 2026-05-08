import { saveProfile } from "@/app/actions";
import { getUserAndProfile } from "@/lib/data";

export default async function OnboardingPage({ searchParams }: { searchParams: { error?: string } }) {
  const { profile } = await getUserAndProfile();

  return (
    <div className="stack">
      <section className="panel">
        <h1>Set your quest compass</h1>
        <p className="muted">Use a broad city or area. ProjectQuest never needs precise GPS for v1.</p>
      </section>
      {searchParams.error ? <div className="error">{searchParams.error}</div> : null}
      <form className="form-card" action={saveProfile}>
        <div className="field">
          <label htmlFor="display_name">Display name</label>
          <input id="display_name" name="display_name" required defaultValue={profile?.display_name ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="area">City or area</label>
          <input id="area" name="area" required placeholder="Madrid, Gracia, East London" defaultValue={profile?.area ?? ""} />
        </div>
        <button className="button" type="submit">Start questing</button>
      </form>
    </div>
  );
}
