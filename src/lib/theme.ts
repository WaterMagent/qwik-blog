export const accents = [
  { id: "violet", name: "暮紫", color: "#8b5cf6" },
  { id: "blue", name: "雾蓝", color: "#3b82f6" },
  { id: "emerald", name: "苔绿", color: "#10b981" },
  { id: "rose", name: "莓红", color: "#f43f5e" },
  { id: "amber", name: "暖橙", color: "#f59e0b" },
] as const;

export type Accent = (typeof accents)[number]["id"];
export type ThemeMode = "dark" | "light";

export function applyTheme(mode: ThemeMode, accent: Accent) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.dataset.theme = accent;
  document.documentElement.style.colorScheme = mode;
  localStorage.setItem("riemuli-theme", mode);
  localStorage.setItem("riemuli-accent", accent);
}
