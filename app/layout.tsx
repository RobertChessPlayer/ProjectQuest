import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Compass } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProjectQuest",
  description: "Real-life side quests for everyday adventure."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="shell">
          <header className="topbar">
            <a className="brand" href="/">
              <span className="brand-mark">
                <Compass size={19} />
              </span>
              ProjectQuest
            </a>
          </header>
          {children}
        </main>
      </body>
    </html>
  );
}
