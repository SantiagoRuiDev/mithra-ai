export default defineNuxtConfig({
  compatibilityDate: "2026-11-29",
  ssr: true,
  css: ["~/assets/css/main.css"],
  app: {
    head: {
      title: "mithra — an agentic software factory you install into a project",
      htmlAttrs: { lang: "en" },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "Mithra is a layer of rules and context that lives inside each repository: complexity-proportional process, git discipline, agentic review and deploy handholding — installed by a CLI, loaded by AI coding agents.",
        },
        { name: "theme-color", content: "#050505" },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      ],
    },
  },
});
