import nbUi from "../src/module";
import {defineNuxtConfig} from "nuxt/config";

export default defineNuxtConfig({
    ssr: false,
    modules: [
        "@unocss/nuxt",
        nbUi,
    ],
    // Wind 预设不含 reset，缺失时原生 button 会露浏览器默认边框
    css: ["@unocss/reset/tailwind.css"],
    compatibilityDate: "2026-07-03",
    devtools: {
        enabled: false,
    },
});
