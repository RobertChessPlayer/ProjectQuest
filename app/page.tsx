import { redirect } from "next/navigation";
import { AppNav } from "@/components/AppNav";
import { QuestCard } from "@/components/QuestCard";
import { getUserAndProfile, needsOnboarding } from "@/lib/data";
import { categories } from "@/lib/types";
import { nextLevelXp } from "@/lib/progression";
import type { Quest, QuestCategory } from "@/lib/types";

export default async function HomePage({ searchParams }: { searchParams: { category?: string } }) {
  const { supabase, user, profile } = await getUserAndProfile();
  if (needsOnboarding(profile)) redirect("/onboarding");

  const category = categories.includes(searchParams.category as QuestCategory)
    ? (searchParams.category as QuestCategory)
    : null;

  const { data: completions } = await supabase
    .from("quest_completions")
    .select("quest_id")
    .eq("user_id", user.id);
  const completedIds = new Set((completions ?? []).map((row) => row.quest_id));

  let query = supabase.from("quests").select("*").order("created_at", { ascending: false });
  if (category) query = query.eq("category", category);
  const { data: quests } = await query.returns<Quest[]>();

  const ranked = (quests ?? []).sort((a, b) => {
    const aDone = completedIds.has(a.id) ? -1000 : 0;
    const bDone = completedIds.has(b.id) ? -1000 : 0;
    const aLocal = a.area_tag && profile?.area?.toLowerCase().includes(a.area_tag.toLowerCase()) ? 80 : 0;
    const bLocal = b.area_tag && profile?.area?.toLowerCase().includes(b.area_tag.toLowerCase()) ? 80 : 0;
    return bLocal + bDone + b.xp_reward - (aLocal + aDone + a.xp_reward);
  });

  const nextXp = nextLevelXp(profile!.level);

  return (
    <>
      <section className="panel stack">
        <div>
          <p className="muted">Today near {profile!.area}</p>
          <h1>Choose your next side quest.</h1>
        </div>
        <div className="grid">
          <div className="stat">
            <span className="muted">Level</span>
            <strong>{profile!.level}</strong>
          </div>
          <div className="stat">
            <span className="muted">XP</span>
            <strong>{profile!.xp}</strong>
            <small className="muted">{nextXp - profile!.xp} to next</small>
          </div>
        </div>
      </section>
      <div className="filter-row">
        <a className={!category ? "active" : ""} href="/">All</a>
        {categories.map((item) => (
          <a key={item} className={category === item ? "active" : ""} href={`/?category=${item}`}>
            {item}
          </a>
        ))}
      </div>
      <section className="quest-list stack">
        {ranked.map((quest) => (
          <QuestCard key={quest.id} quest={quest} completed={completedIds.has(quest.id)} />
        ))}
      </section>
      <AppNav active="home" profile={profile} />
    </>
  );
}
