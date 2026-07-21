import {defineConfig, presetIcons, presetWind3} from "unocss";

/**
 * playground UnoCSS 配置。
 *
 * - presetWind3 + presetIcons：与消费方模板同款双地基，缺一则原子类/图标不生成。
 * - content.filesystem 把 ../src 组件库源码纳入扫描，库组件内部写死的类
 *   （图标、arbitrary 变量类）无需 safelist 即可生成。
 */
export default defineConfig({
    presets: [
        presetWind3(),
        presetIcons({
            scale: 1.1,
            extraProperties: {
                display: "inline-block",
                "vertical-align": "middle",
            },
        }),
    ],
    content: {
        filesystem: ["../src/**/*.{vue,ts}"],
    },
});
