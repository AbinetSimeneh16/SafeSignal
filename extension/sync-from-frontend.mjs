// Copies the shared message checker from the website into the extension.
// Run after changing the checker or the code-word dictionary:  node extension/sync-from-frontend.mjs
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "..", "frontend", "src", "features", "ai");
for (const file of ["analyzerCore.js", "textNormalize.js", "lexicon.json"]) {
  copyFileSync(join(source, file), join(here, "lib", file));
  console.log(`copied ${file}`);
}
