import {defineConfig} from "vite";
export default defineConfig({publicDir:false,build:{ssr:"scripts/monitor-profiles.ts",outDir:"dist-monitor",emptyOutDir:true}});
