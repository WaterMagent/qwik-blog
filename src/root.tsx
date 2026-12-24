import { component$, isDev } from "@builder.io/qwik";
import { QwikCityProvider, RouterOutlet } from "@builder.io/qwik-city";
import { FlowbiteProvider } from "flowbite-qwik";
import { MusicPlayerProvider } from "./components/music-player";
import { RouterHead } from "./components/router-head/router-head";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import "./global.css";

const themeScript = `(()=>{try{const t=localStorage.getItem('riemuli-theme')||'dark';const a=localStorage.getItem('riemuli-accent')||'violet';document.documentElement.classList.toggle('dark',t!=='light');document.documentElement.dataset.theme=a;document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.classList.add('dark');}})()`;

export default component$(() => {
  return (
    <QwikCityProvider>
      <head>
        <meta charset="utf-8" />
        <meta name="theme-color" content="#0b0d12" />
        <script dangerouslySetInnerHTML={themeScript} />
        {!isDev && (
          <link
            rel="manifest"
            href={`${import.meta.env.BASE_URL}manifest.json`}
          />
        )}
        <RouterHead />
      </head>
      <body lang="zh-CN">
        <FlowbiteProvider toastPosition="top-right" theme="purple">
          <MusicPlayerProvider>
            <RouterOutlet />
          </MusicPlayerProvider>
        </FlowbiteProvider>
      </body>
    </QwikCityProvider>
  );
});
