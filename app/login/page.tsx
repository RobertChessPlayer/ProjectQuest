import { Mail } from "lucide-react";
import { signIn } from "@/app/actions";

export default function LoginPage({ searchParams }: { searchParams: { message?: string } }) {
  return (
    <div className="stack">
      <section className="hero">
        <p>Real life, lightly enchanted.</p>
        <h1>ProjectQuest</h1>
        <p>Sign in with email to collect safe side quests, track XP, and add your own ideas to the quest board.</p>
      </section>
      {searchParams.message ? <div className="notice">{searchParams.message}</div> : null}
      <form className="form-card" action={signIn}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required placeholder="you@example.com" />
        </div>
        <button className="button" type="submit">
          <Mail size={18} /> Send magic link
        </button>
      </form>
    </div>
  );
}
