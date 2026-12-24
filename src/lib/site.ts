export const site = {
  name: "Riemuli",
  title: "Riemuli 的数字花园",
  description: "记录代码、设计与生活，也收藏那些值得反复思考的瞬间。",
  avatar: "https://avatars.githubusercontent.com/u/195563565",
  github: "https://github.com/Riemuli",
  email: "mailto:hi@riemuli.dev",
  nav: [
    { label: "主页", href: "/", key: "home" },
    { label: "文章", href: "/posts/", key: "posts" },
    { label: "归档", href: "/archive/", key: "archive" },
    { label: "留言", href: "/guestbook/", key: "guestbook" },
    { label: "音乐", href: "/music/", key: "music" },
  ],
} as const;
