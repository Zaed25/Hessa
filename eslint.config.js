import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

/*
 * Size and complexity limits from CLAUDE.md (Barada Labs rules, section 3).
 * They fail CI; split code by responsibility before it gets close.
 */
const sizeLimits = {
  "max-lines": ["error", { max: 500, skipBlankLines: true, skipComments: true }],
  "max-lines-per-function": ["error", { max: 80, skipBlankLines: true, skipComments: true }],
  complexity: ["error", 10],
  "max-params": ["error", 3],
  "max-depth": ["error", 4],
};

export default tseslint.config(
  { ignores: ["**/node_modules/**", "**/.expo/**", "**/dist/**", "**/web-build/**", "**/expo-env.d.ts"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx,js,mjs,cjs}"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      ...sizeLimits,
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["**/*.tsx", "apps/mobile/src/**/*.ts", "packages/ui/src/**/*.ts"],
    plugins: { "react-hooks": reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    // packages/* are the future shared platform: they must never depend on an app.
    files: ["packages/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: ["@/*", "@hessa/mobile", "**/apps/**"] }] },
  },
  {
    // Browser journeys and their static server run by plain Node against the web build.
    files: ["apps/mobile/e2e/**/*.cjs"],
    languageOptions: { sourceType: "commonjs", globals: { ...globals.node, ...globals.browser } },
    rules: { "@typescript-eslint/no-require-imports": "off", "no-console": "off", "max-lines-per-function": "off" },
  },
  {
    files: ["**/*.test.ts"],
    rules: { "max-lines-per-function": "off" },
  },
);
