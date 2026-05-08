import { CheckCircle2, Clock3, Sparkles } from "lucide-react";
import type { Quest } from "@/lib/types";

export function QuestCard({ quest, completed = false }: { quest: Quest; completed?: boolean }) {
  return (
    <a className={`quest-card ${completed ? "completed" : ""}`} href={`/quests/${quest.id}`}>
      <div className="quest-title">
        <h3>{quest.title}</h3>
        {completed ? <CheckCircle2 color="#2f7d52" size={22} /> : <Sparkles color="#f3b344" size={22} />}
      </div>
      <p className="muted">{quest.objective}</p>
      <div className="tags">
        <span className="tag">{quest.category}</span>
        <span className="tag">{quest.difficulty}</span>
        <span className="tag">
          <Clock3 size={14} /> {quest.estimated_minutes}m
        </span>
        <span className="tag gold">+{quest.xp_reward} XP</span>
      </div>
    </a>
  );
}
