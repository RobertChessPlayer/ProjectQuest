import { Compass, PlusCircle, ShieldCheck, UserRound } from "lucide-react";
import type { Profile } from "@/lib/types";

export function AppNav({ active, profile }: { active: string; profile: Profile | null }) {
  return (
    <nav className="nav" aria-label="Primary">
      <a className={active === "home" ? "active" : ""} href="/">
        <Compass size={19} /> Quests
      </a>
      <a className={active === "submit" ? "active" : ""} href="/submit">
        <PlusCircle size={19} /> Create
      </a>
      {profile?.is_admin ? (
        <a className={active === "moderate" ? "active" : ""} href="/moderate">
          <ShieldCheck size={19} /> Review
        </a>
      ) : (
        <a className={active === "profile" ? "active" : ""} href="/profile">
          <UserRound size={19} /> Profile
        </a>
      )}
      <a className={active === "profile" ? "active" : ""} href="/profile">
        <UserRound size={19} /> Me
      </a>
    </nav>
  );
}
