// Empacota o servidor (com @greg/shared e dependências) num único arquivo,
// para a imagem do Fly.io não precisar do monorepo inteiro.
import { build } from "esbuild";

await build({
  entryPoints: ["src/index.ts", "src/migrate.ts"],
  outdir: "dist",
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  sourcemap: true,
  // Dependências nativas opcionais do ws.
  external: ["bufferutil", "utf-8-validate"],
  banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" },
});
console.log("build ok");
