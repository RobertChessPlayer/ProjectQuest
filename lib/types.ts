export type QuestCategory =
  | "wellness"
  | "exploration"
  | "creativity"
  | "observation"
  | "errand"
  | "kindness";

export type Difficulty = "easy" | "medium" | "bold";

export type Profile = {
  id: string;
  display_name: string | null;
  area: string | null;
  xp: number;
  level: number;
  is_admin: boolean;
  created_at: string;
};

export type Quest = {
  id: string;
  title: string;
  objective: string;
  category: QuestCategory;
  difficulty: Difficulty;
  estimated_minutes: number;
  xp_reward: number;
  area_tag: string | null;
  safety_note: string;
  author_id: string | null;
  created_at: string;
};

export type QuestSubmission = {
  id: string;
  title: string;
  objective: string;
  category: QuestCategory;
  difficulty: Difficulty;
  estimated_minutes: number;
  area_tag: string | null;
  safety_note: string;
  status: "pending" | "approved" | "rejected";
  moderator_note: string | null;
  created_at: string;
};

export const categories: QuestCategory[] = [
  "wellness",
  "exploration",
  "creativity",
  "observation",
  "errand",
  "kindness"
];

export const difficulties: Difficulty[] = ["easy", "medium", "bold"];
