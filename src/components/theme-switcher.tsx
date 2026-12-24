import { $, component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import {
  IconCheckOutline,
  IconMoonOutline,
  IconPaletteOutline,
  IconSunOutline,
} from "~/components/icons";
import { accents, applyTheme, type Accent, type ThemeMode } from "~/lib/theme";

export const ThemeSwitcher = component$(() => {
  const mode = useSignal<ThemeMode>("dark");
  const accent = useSignal<Accent>("violet");

  // eslint-disable-next-line qwik/no-use-visible-task -- 主人，这里需要在组件可见后读取浏览器主题，避免在服务端访问 DOM 喵。
  useVisibleTask$(() => {
    mode.value = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
    const saved = localStorage.getItem("riemuli-accent") as Accent | null;
    if (accents.some((item) => item.id === saved)) accent.value = saved!;
  });

  const updateMode = $((next: ThemeMode) => {
    mode.value = next;
    applyTheme(mode.value, accent.value);
  });

  const updateAccent = $((next: Accent) => {
    accent.value = next;
    applyTheme(mode.value, accent.value);
  });

  return (
    <details class="group relative">
      <summary
        class="flex h-10 list-none items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text)]"
        aria-label="外观设置"
        title="外观设置"
      >
        <IconPaletteOutline class="h-4.5 w-4.5" />
        <span class="hidden xl:inline">外观</span>
        <span
          class="h-2.5 w-2.5 rounded-full bg-[var(--accent)]"
          aria-hidden="true"
        />
      </summary>
      <div class="absolute right-0 z-50 mt-3 w-72 rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 shadow-2xl shadow-black/20">
        <div class="mb-4">
          <p class="mb-2.5 text-xs font-semibold tracking-wider text-[var(--subtle)]">
            明暗模式
          </p>
          <div class="grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface-soft)] p-1">
            <button
              type="button"
              class={[
                "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                mode.value === "light"
                  ? "bg-[var(--surface-raised)] text-[var(--text)] shadow-sm"
                  : "text-[var(--muted)]",
              ]}
              onClick$={() => updateMode("light")}
              aria-pressed={mode.value === "light"}
            >
              <IconSunOutline class="h-4 w-4" />
              浅色
            </button>
            <button
              type="button"
              class={[
                "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                mode.value === "dark"
                  ? "bg-[var(--surface-raised)] text-[var(--text)] shadow-sm"
                  : "text-[var(--muted)]",
              ]}
              onClick$={() => updateMode("dark")}
              aria-pressed={mode.value === "dark"}
            >
              <IconMoonOutline class="h-4 w-4" />
              深色
            </button>
          </div>
        </div>
        <div>
          <p class="mb-2.5 text-xs font-semibold tracking-wider text-[var(--subtle)]">
            主色调
          </p>
          <div class="flex items-center justify-between gap-2">
            {accents.map((item) => (
              <button
                key={item.id}
                type="button"
                class={[
                  "flex h-10 w-10 items-center justify-center rounded-xl border-2 transition hover:scale-105",
                  accent.value === item.id
                    ? "border-[var(--text)]"
                    : "border-transparent",
                ]}
                style={{
                  backgroundColor: `${item.color}22`,
                  color: item.color,
                }}
                onClick$={() => updateAccent(item.id)}
                aria-label={`切换为${item.name}`}
                aria-pressed={accent.value === item.id}
                title={item.name}
              >
                {accent.value === item.id ? (
                  <IconCheckOutline class="h-5 w-5" />
                ) : (
                  <span
                    class="h-4 w-4 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
        <p class="mt-4 border-t border-[var(--border)] pt-3 text-xs leading-5 text-[var(--subtle)]">
          设置会保存在当前浏览器中
        </p>
      </div>
    </details>
  );
});
