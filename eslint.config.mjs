import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The original site's bundle, vendored verbatim as reference material (see CLAUDE.md,
    // "Porting or fixing a section component"). It is minified third-party output that is never
    // imported or built — linting it produced ~96 errors that drowned out real ones, and the one
    // thing we must never do to these files is "fix" them.
    "docs/**",
  ]),
]);

export default eslintConfig;
