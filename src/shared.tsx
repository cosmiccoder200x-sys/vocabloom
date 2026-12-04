import { useEffect, useState } from "react";
import { cards } from "./repo";
import type { Card } from "./domain";
import "./style.css";
export function Brand() {
  return (
    <header>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="mark"
      >
        <path fill="currentColor" d="m2 10 14-7 14 7-14 7z" />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          d="m3 16 13 6.5L29 16M3 22l13 6.5L29 22"
        />
      </svg>
      VocaBloom
    </header>
  );
}
export function useLibrary() {
  const [list, setList] = useState<Card[] | null>(null),
    [error, setError] = useState(""),
    [now, setNow] = useState(Date.now);
  useEffect(() => {
    let sequence = 0;
    const load = async () => {
      const ticket = ++sequence;
      try {
        const data = await cards();
        if (ticket === sequence) {
          setList(data);
          setError("");
        }
      } catch (e) {
        if (ticket === sequence) {
          setList(null);
          setError(String(e));
        }
      }
    };
    const changed = (
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) => {
      if (area === "local") {
        if (changes.cards) void load();
        if (changes.theme)
          document.documentElement.dataset.theme =
            changes.theme.newValue === "light" ? "light" : "dark";
      }
    };
    chrome.storage.onChanged.addListener(changed);
    void load();
    void chrome.storage.local
      .get("theme")
      .then(
        (d) =>
          (document.documentElement.dataset.theme =
            d.theme === "light" ? "light" : "dark"),
      );
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => {
      sequence++;
      chrome.storage.onChanged.removeListener(changed);
      clearInterval(timer);
    };
  }, []);
  return {
    list,
    error,
    due: (list ?? [])
      .filter((c) => Date.parse(c.dueAt) <= Math.max(now, Date.now()))
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt)),
  };
}
