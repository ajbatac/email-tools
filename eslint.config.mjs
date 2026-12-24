import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{js,jsx,ts,tsx}", "workers/**/*.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: ":matches(Identifier, JSXIdentifier)[name=/^(Lucide)?Sparkles?(Icon)?$/]",
          message: "Use the shared WizardIcon.",
        },
        {
          selector: ":matches(Literal, JSXText)[value=/[\u2014\u2728]|lucide-sparkles?/], TemplateElement[value.cooked=/[\u2014\u2728]|lucide-sparkles?/]",
          message: "Use a comma for an em dash and WizardIcon for a sparkle.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // vinext & Cloudflare build outputs:
    ".cloudflare/**",
    ".vinext/**",
    "dist/**",
  ]),
]);

export default eslintConfig;
