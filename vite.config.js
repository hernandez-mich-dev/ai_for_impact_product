import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  // Relative asset paths so the built dist/ folder works from any host or subfolder.
  base: "./",
  server: {
    port: 5173,
    // The form demo stands alone on this branch, so the dev server opens it first.
    // The petitioner page (/) and court page (/court/) are still built and reachable by address.
    open: "/form/"
  },
  build: {
    // Three pages: the petitioner tool at /, the court triage queue at /court/ and the form demo at /form/
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        court: resolve(import.meta.dirname, "court/index.html"),
        form: resolve(import.meta.dirname, "form/index.html")
      }
    }
  }
});
