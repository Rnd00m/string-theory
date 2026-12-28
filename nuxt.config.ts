// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  devServer: { host: "127.0.0.1" },
  hooks: {
    // Nuxt 4.7 still passes the legacy CSS sourcemap option to Vite.
    "vite:extendConfig"(config) {
      if (config.css?.devSourcemap === undefined) return;
      config.dev ??= {};
      if (typeof config.dev.sourcemap !== "boolean") {
        config.dev.sourcemap ??= {};
        config.dev.sourcemap.css ??= config.css.devSourcemap;
      }
      delete config.css.devSourcemap;
    },
  },
  vite: {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [{ name: "zrender", test: /[\\/]zrender[\\/]/ }],
          },
        },
      },
    },
  },
  modules: [
    "@pinia/nuxt",
    "@vercel/analytics/nuxt",
    "@nuxtjs/color-mode",
    "nuxt-headlessui",
    "@vite-pwa/nuxt",
    "@nuxtjs/sitemap",
  ],
  postcss: {
    plugins: { tailwindcss: {} },
  },
  pwa: {
    manifest: {
      name: "String Theory",
      short_name: "String Theory",
      description:
        "A simple app to learn guitar and bass. Learn the notes, intervals, and chords on the fretboard. Use tools to help you practice and improve your skills.",
      icons: [
        {
          src: "/icons/icon_192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "/icons/icon_512.png",
          sizes: "512x512",
          type: "image/png",
        },
        {
          src: "/icons/maskable_icon_192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "maskable",
        },
        {
          src: "/icons/maskable_icon_512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
      lang: "en",
      theme_color: "#2d69eb",
      background_color: "#2d69eb",
      display: "standalone",
      start_url: "/",
      categories: ["education", "music", "utilities"],
    },
    generateSW: {
      navigateFallback: "/",
    },
    devOptions: {
      enabled: true,
      type: "module",
    },
  },
  routeRules: {
    "/exercises/ear-training/find-intervals": {ssr: false},
    "/tools/tuner": {ssr: false},
  },
  site: {
    name: "String Theory",
    hostname: "https://string-theory.app",
    url: "https://string-theory.app"
  },
  colorMode: {
    preference: "winter",
    dataValue: "theme", // activate data-theme in <html> tag
    classSuffix: "",
  },
  experimental: { renderJsonPayloads: false },
  components: [
    {
      path: "~/components", // will get any components nested in let's say /components/test too
      pathPrefix: false,
      extensions: ["vue"],
    },
  ],
  build: {
    transpile: ["echarts", "zrender", "tslib"],
  },
});
