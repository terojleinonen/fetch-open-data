"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"noir" | "ivory">("noir");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved =
        (document.documentElement.dataset.theme === "ivory" ? "ivory" : "noir");
      setTheme(saved);
      document.documentElement.dataset.theme = saved;
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const change = () => {
    const next = theme === "noir" ? "ivory" : "noir";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("sku-theme", next); } catch { /* Storage is optional in private sessions. */ }
  };
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-pressed={theme === "ivory"}
      onClick={change}
      aria-label="Light theme"
      title={`Switch to ${theme === "noir" ? "light" : "dark"} theme`}
    >
      <i aria-hidden="true" />
      <span>Light theme</span>
    </button>
  );
}
