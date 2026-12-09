import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "dist/",
      "node_modules/",
      ".claude/",
      "specs/",
      "docs/",
      "**/*.md",
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    // Expected values come from the spec, never from the code (CODING_STANDARDS.md, Tests).
    files: ["e2e/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/src/**"],
              message: "e2e expected values come from the spec, not src/.",
            },
          ],
        },
      ],
    },
  },
);
