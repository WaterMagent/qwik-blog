import { $, component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import { Button, Dropdown } from "flowbite-qwik";
import {
  IconMoonOutline,
  IconPaletteOutline,
  IconSunOutline,
} from "flowbite-qwik-icons";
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
    <Dropdown
      closeWhenSelect={false}
      class="max-w-none"
      as={
        <Button
          type="button"
          color="alternative"
          size="sm"
          prefix={IconPaletteOutline}
          class="h-10 rounded-xl border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)]"
          aria-label="外观设置"
          title="外观设置"
        >
          <span class="hidden xl:inline">外观</span>
          <span
            class="h-2.5 w-2.5 rounded-full bg-[var(--accent)]"
            aria-hidden="true"
          />
        </Button>
      }
    >
      <Dropdown.Item header>明暗模式</Dropdown.Item>
      <Dropdown.Item
        value="light"
        icon={IconSunOutline}
        onClick$={() => updateMode("light")}
      >
        浅色
      </Dropdown.Item>
      <Dropdown.Item
        value="dark"
        icon={IconMoonOutline}
        onClick$={() => updateMode("dark")}
      >
        深色
      </Dropdown.Item>
      <Dropdown.Item divider />
      <Dropdown.Item header>主色调</Dropdown.Item>
      {accents.map((item) => (
        <Dropdown.Item
          key={item.id}
          value={item.id}
          onClick$={() => updateAccent(item.id)}
        >
          <span class="flex items-center gap-2">
            <span
              class="h-3 w-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.name}
          </span>
        </Dropdown.Item>
      ))}
    </Dropdown>
  );
});
