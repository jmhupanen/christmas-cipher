import { defineConfig } from "vite";

// Keep assets relative so the same build works at / and /<repository>/.
export default defineConfig({ base: "./" });
