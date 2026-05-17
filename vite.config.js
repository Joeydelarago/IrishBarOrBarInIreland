import { defineConfig } from "vite";

const githubPagesBase = "/IrishBarOrBarInIreland/";

export default defineConfig(({ command }) => {
  return {
    base: command === "build" ? githubPagesBase : "/"
  };
});
