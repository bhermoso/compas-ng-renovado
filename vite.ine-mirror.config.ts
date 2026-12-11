import {defineConfig} from "vite";
// Empaqueta scripts/mirror-ine.ts para ejecutarlo con Node en la publicación.
export default defineConfig({publicDir:false,build:{ssr:"scripts/mirror-ine.ts",outDir:"dist-ine-mirror",emptyOutDir:true}});
